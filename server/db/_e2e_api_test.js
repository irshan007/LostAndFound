/**
 * Isolated API integration & security verification tests.
 * Uses an isolated test database (TEST_MONGODB_URI or mongodb://127.0.0.1:27017/lostandfound_audit_test)
 * and NEVER modifies the production database.
 */
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import sharp from 'sharp'

process.env.NODE_ENV = 'test'
process.env.JWT_SECRET = process.env.JWT_SECRET || 'isolated_test_jwt_secret_for_verification_only'
process.env.MONGODB_URI =
  process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/lostandfound_audit_test'

const { connectMongoDB, disconnectMongoDB } = await import('../config/mongodb.js')
const { initDb } = await import('./init.js')
const { default: app } = await import('../server.js')
const { default: User } = await import('../models/User.js')
const { default: Item } = await import('../models/Item.js')
const { default: ItemImage } = await import('../models/ItemImage.js')
const { default: Department } = await import('../models/Department.js')

const results = []
const log = (name, ok, detail = '') => {
  results.push({ name, ok, detail })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`)
}

const run = async () => {
  await connectMongoDB(process.env.MONGODB_URI)

  // Reset isolated test DB
  await Promise.all([
    Item.deleteMany({}),
    ItemImage.deleteMany({}),
    User.deleteMany({}),
    Department.deleteMany({}),
  ])

  // Verify initDb creates departments/indexes WITHOUT demo users or items
  await initDb()
  const initUsers = await User.countDocuments()
  const initItems = await Item.countDocuments()
  const initDepts = await Department.countDocuments()
  log(
    'initDb creates departments without demo users/items',
    initUsers === 0 && initItems === 0 && initDepts > 0,
    `depts=${initDepts}, users=${initUsers}, items=${initItems}`
  )

  // Seed isolated test accounts & foreign department item
  const testPassword = `TestPass_${Date.now()}!`
  const hash = await bcrypt.hash(testPassword, 10)
  const [studentUser, cseHead, libHead] = await User.create([
    {
      username: 'test_student',
      name: 'Test Student',
      email: 'test.student@example.edu',
      password: hash,
      role: 'student',
      department: 'CSE',
    },
    {
      username: 'test_cse_head',
      name: 'Test CSE Head',
      email: 'test.cse@example.edu',
      password: hash,
      role: 'dept_head',
      department: 'CSE',
    },
    {
      username: 'test_lib_head',
      name: 'Test Library Head',
      email: 'test.lib@example.edu',
      password: hash,
      role: 'dept_head',
      department: 'Library',
    },
  ])

  const foreignItem = await Item.create({
    title: 'AUDIT-TEST Foreign Library Item',
    location: 'Library Desk',
    department: 'Library',
    status: 'active',
    postedBy: libHead._id,
  })

  // Start Express server on ephemeral port
  const server = app.listen(0)
  const { port } = server.address()
  const API = `http://127.0.0.1:${port}/api`

  const req = async (endpoint, { method = 'GET', token, body, formData } = {}) => {
    const headers = {}
    if (token) headers.Authorization = `Bearer ${token}`
    let payload = body
    if (formData) {
      payload = formData
    } else if (body && typeof body === 'object') {
      headers['Content-Type'] = 'application/json'
      payload = JSON.stringify(body)
    }
    const res = await fetch(`${API}${endpoint}`, { method, headers, body: payload })
    const text = await res.text()
    let data = {}
    try {
      data = text ? JSON.parse(text) : {}
    } catch {
      data = { raw: text }
    }
    return { status: res.status, data, headers: res.headers }
  }

  try {
    // 1. Health check
    {
      const { status, data } = await req('/health')
      log('health endpoint', status === 200 && data.mongoConnected === true, `${status}`)
    }

    // 2. Bad login + NoSQL injection object payload
    {
      const { status } = await req('/auth/login', {
        method: 'POST',
        body: { identifier: 'test_student', password: 'wrong-password' },
      })
      log('invalid login rejected', status === 401, String(status))

      const nosql = await req('/auth/login', {
        method: 'POST',
        body: { identifier: { $ne: '' }, password: { $ne: '' } },
      })
      log('NoSQL injection login payload rejected', nosql.status === 400, String(nosql.status))
    }

    // 3. Valid student & dept_head logins
    let studentToken = ''
    let cseToken = ''
    {
      const sRes = await req('/auth/login', {
        method: 'POST',
        body: { identifier: 'test_student', password: testPassword },
      })
      studentToken = sRes.data.token
      log('student login', sRes.status === 200 && sRes.data.user?.role === 'student', sRes.data.user?.role)

      const dRes = await req('/auth/login', {
        method: 'POST',
        body: { identifier: 'test_cse_head', password: testPassword },
      })
      cseToken = dRes.data.token
      log('dept_head login', dRes.status === 200 && dRes.data.user?.role === 'dept_head', dRes.data.user?.department)
    }

    // 4. Unauthorized & invalid/expired JWT handling
    {
      const noTok = await req('/auth/me')
      log('missing token rejected (401)', noTok.status === 401, String(noTok.status))

      const badTok = await req('/auth/me', { token: 'invalid.jwt.token' })
      log('invalid JWT rejected (401)', badTok.status === 401, String(badTok.status))

      const expiredTok = jwt.sign(
        { id: studentUser._id.toString(), role: 'student' },
        process.env.JWT_SECRET,
        { expiresIn: -10 }
      )
      const expRes = await req('/auth/me', { token: expiredTok })
      log('expired JWT rejected (401)', expRes.status === 401, String(expRes.status))
    }

    // 5. Student authorization restrictions
    {
      const createRes = await req('/items', {
        method: 'POST',
        token: studentToken,
        body: { title: 'Forbidden Item', location: 'CSE Lab' },
      })
      log('student blocked from creating items (403)', createRes.status === 403, String(createRes.status))

      const usersRes = await req('/admin/users', { token: studentToken })
      log('student blocked from admin users (403)', usersRes.status === 403, String(usersRes.status))
    }

    // 6. Invalid image rejection (corrupted bytes)
    {
      const form = new FormData()
      form.append('title', 'Corrupted Image Item')
      form.append('location', 'CSE Lab')
      form.append('image', new Blob([Buffer.from('not-a-real-image')], { type: 'image/png' }), 'fake.png')

      const badImgRes = await req('/items', {
        method: 'POST',
        token: cseToken,
        formData: form,
      })
      log('corrupted image rejected (400)', badImgRes.status === 400, badImgRes.data.message || String(badImgRes.status))
    }

    // 7. Valid image upload, item creation, retrieval, status change, deletion, orphan image cleanup
    const pngBuffer = await sharp({
      create: { width: 400, height: 300, channels: 3, background: { r: 79, g: 70, b: 229 } },
    })
      .png()
      .toBuffer()

    let createdId = null
    let imageId = null
    {
      const form = new FormData()
      form.append('title', 'AUDIT-TEST Valid Item')
      form.append('location', 'CSE Lab 2')
      form.append('description', 'Pickup Block: CSE Dept Office')
      form.append('image', new Blob([pngBuffer], { type: 'image/png' }), 'valid.png')

      const createRes = await req('/items', {
        method: 'POST',
        token: cseToken,
        formData: form,
      })
      createdId = createRes.data.data?.id
      imageId = createRes.data.data?.imageId
      log('item create with image upload (201)', createRes.status === 201 && Boolean(createdId) && Boolean(imageId))
    }

    if (imageId) {
      const imgRes = await fetch(`${API}/images/${imageId}`)
      const buf = Buffer.from(await imgRes.arrayBuffer())
      log('image retrieval (200 WebP)', imgRes.status === 200 && imgRes.headers.get('content-type')?.includes('image/webp') && buf.length > 0)
    }

    // 8. Department isolation
    {
      const statusRes = await req(`/items/${foreignItem._id.toString()}/status`, {
        method: 'PUT',
        token: cseToken,
        body: { status: 'claimed' },
      })
      log('dept isolation on status update (403)', statusRes.status === 403, String(statusRes.status))

      const delRes = await req(`/items/${foreignItem._id.toString()}`, {
        method: 'DELETE',
        token: cseToken,
      })
      log('dept isolation on delete (403)', delRes.status === 403, String(delRes.status))
    }

    // 9. Own-department status changes (claimed / active)
    if (createdId) {
      const claimed = await req(`/items/${createdId}/status`, {
        method: 'PUT',
        token: cseToken,
        body: { status: 'claimed' },
      })
      log('mark item claimed', claimed.status === 200 && claimed.data.data?.status === 'claimed')

      const active = await req(`/items/${createdId}/status`, {
        method: 'PUT',
        token: cseToken,
        body: { status: 'active' },
      })
      log('mark item active', active.status === 200 && active.data.data?.status === 'active')
    }

    // 10. Password hash never exposed
    {
      const itemsRes = await req('/items')
      const usersRes = await req('/admin/users', { token: cseToken })
      const noPwd =
        !JSON.stringify(itemsRes.data).includes('"password"') &&
        !JSON.stringify(usersRes.data).includes('"password"')
      log('no password hashes in API payloads', noPwd)
    }

    // 11. Delete item + verify orphaned image deleted
    if (createdId) {
      const delRes = await req(`/items/${createdId}`, { method: 'DELETE', token: cseToken })
      log('delete own item (200)', delRes.status === 200)
    }
    if (imageId) {
      const imgAfter = await fetch(`${API}/images/${imageId}`)
      log('orphaned image deleted (404)', imgAfter.status === 404, String(imgAfter.status))
    }

    // 12. Dept head student management (rejects short password, creates & deletes student)
    {
      const shortRes = await req('/admin/users', {
        method: 'POST',
        token: cseToken,
        body: { name: 'Short Pass', username: 'short_pass', password: '123', role: 'student' },
      })
      log('reject short password (400)', shortRes.status === 400, String(shortRes.status))

      const okRes = await req('/admin/users', {
        method: 'POST',
        token: cseToken,
        body: {
          name: 'New Student',
          username: 'new_cse_student',
          password: 'ValidPassword123!',
          role: 'student',
        },
      })
      log('dept head creates student (201)', okRes.status === 201 && okRes.data.data?.role === 'student')

      if (okRes.data.data?.id) {
        const delStudent = await req(`/admin/users/${okRes.data.data.id}`, {
          method: 'DELETE',
          token: cseToken,
        })
        log('dept head deletes own-dept student (200)', delStudent.status === 200)
      }
    }
  } finally {
    await new Promise((resolve) => server.close(resolve))
    await mongoose.connection.dropDatabase()
    await disconnectMongoDB()
  }

  const failed = results.filter((r) => !r.ok)
  console.log('\n────────────────────────────────────')
  console.log(`Results: ${results.length - failed.length}/${results.length} passed`)
  if (failed.length) {
    failed.forEach((f) => console.log(`  - ${f.name}: ${f.detail}`))
    process.exit(1)
  }
  process.exit(0)
}

run().catch(async (err) => {
  console.error('❌ Test runner error:', err.message)
  await disconnectMongoDB().catch(() => {})
  process.exit(1)
})
