/**
 * Isolated API smoke / integration tests.
 * Creates temporary records prefixed with AUDIT-TEST- and cleans them up.
 */
import dotenv from 'dotenv'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

dotenv.config()

const API = process.env.API_BASE || 'http://localhost:5000/api'
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const results = []

const log = (name, ok, detail = '') => {
  results.push({ name, ok, detail })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`)
}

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

const run = async () => {
  // Health
  {
    const { status, data } = await req('/health')
    log('health', status === 200 && data.mongoConnected === true, JSON.stringify(data))
  }

  // Bad login
  {
    const { status, data } = await req('/auth/login', {
      method: 'POST',
      body: { identifier: 'student', password: 'not-the-password' },
    })
    log(
      'login rejects bad password',
      status === 401 && data.message === 'Invalid credentials.',
      `${status} ${data.message}`
    )
  }

  // Student login
  let studentToken = null
  {
    const { status, data } = await req('/auth/login', {
      method: 'POST',
      body: { identifier: 'student', password: '123' },
    })
    studentToken = data.token
    log('student login', status === 200 && data.user?.role === 'student', data.user?.role)
  }

  // Admin login
  let adminToken = null
  let adminUser = null
  {
    const { status, data } = await req('/auth/login', {
      method: 'POST',
      body: { identifier: 'cse_head', password: '123' },
    })
    adminToken = data.token
    adminUser = data.user
    log('dept head login', status === 200 && data.user?.role === 'dept_head', data.user?.department)
  }

  // Student cannot create items
  {
    const { status } = await req('/items', {
      method: 'POST',
      token: studentToken,
      body: {
        title: 'AUDIT-TEST-forbidden',
        location: 'Nowhere',
        department: 'CSE',
      },
    })
    log('student blocked from create', status === 403, String(status))
  }

  // Create PNG fixture and upload
  const pngBuffer = await sharp({
    create: { width: 640, height: 480, channels: 3, background: { r: 99, g: 102, b: 241 } },
  })
    .png()
    .toBuffer()

  const tmpPng = path.join(__dirname, '_audit_fixture.png')
  fs.writeFileSync(tmpPng, pngBuffer)

  let createdId = null
  let imageId = null
  {
    const form = new FormData()
    form.append('title', 'AUDIT-TEST-Item Blue Canvas')
    form.append('location', 'AUDIT-TEST Lab')
    form.append('department', 'CSE')
    form.append('description', 'Pickup Block: AUDIT-TEST Desk')
    form.append('image', new Blob([pngBuffer], { type: 'image/png' }), 'audit.png')

    const { status, data } = await req('/items', {
      method: 'POST',
      token: adminToken,
      formData: form,
    })
    createdId = data.data?.id
    imageId = data.data?.imageId
    log(
      'admin image upload create',
      status === 201 && Boolean(createdId) && Boolean(imageId),
      `id=${createdId} imageId=${imageId}`
    )
  }

  // Retrieve image binary
  if (imageId) {
    const res = await fetch(`${API}/images/${imageId}`)
    const buf = Buffer.from(await res.arrayBuffer())
    const ctype = res.headers.get('content-type')
    log(
      'image retrieval',
      res.status === 200 && ctype?.includes('image') && buf.length > 0,
      `${res.status} ${ctype} ${buf.length}B`
    )
  } else {
    log('image retrieval', false, 'no imageId')
  }

  // Dept head cannot mutate other department (Library item)
  {
    const list = await req('/items')
    const foreign = (list.data.data || []).find(
      (i) => (i.department || '').toLowerCase() === 'library' && !String(i.title).startsWith('AUDIT-TEST')
    )
    if (foreign) {
      const { status } = await req(`/items/${foreign.id}/status`, {
        method: 'PUT',
        token: adminToken,
        body: { status: 'claimed' },
      })
      log('dept isolation on status', status === 403, String(status))
    } else {
      log('dept isolation on status', false, 'no library item found')
    }
  }

  // Mark claimed / reactivate on own item
  if (createdId) {
    const claimed = await req(`/items/${createdId}/status`, {
      method: 'PUT',
      token: adminToken,
      body: { status: 'claimed' },
    })
    log('mark claimed', claimed.status === 200 && claimed.data.data?.status === 'claimed')
    const active = await req(`/items/${createdId}/status`, {
      method: 'PUT',
      token: adminToken,
      body: { status: 'active' },
    })
    log('reactivate', active.status === 200 && active.data.data?.status === 'active')
  }

  // Password never in list payload
  {
    const list = await req('/items')
    log('no password in items payload', !JSON.stringify(list.data).includes('"password"'))
  }

  // Cleanup created item (+ image orphan cleanup)
  if (createdId) {
    const del = await req(`/items/${createdId}`, { method: 'DELETE', token: adminToken })
    log('cleanup delete item', del.status === 200, del.data.message || String(del.status))
  }

  if (imageId) {
    const img = await fetch(`${API}/images/${imageId}`)
    log('image removed after delete', img.status === 404, String(img.status))
  }

  // Invalid image id
  {
    const { status } = await req('/images/not-an-object-id')
    log('invalid image id', status === 400, String(status))
  }

  // Unauthorized dept head create student short password
  {
    const { status, data } = await req('/admin/users', {
      method: 'POST',
      token: adminToken,
      body: {
        name: 'AUDIT-TEST User',
        username: `audit_test_${Date.now()}`,
        password: '123',
        role: 'student',
      },
    })
    log('reject short password', status === 400, data.message || String(status))
  }

  try {
    fs.unlinkSync(tmpPng)
  } catch {
    /* ignore */
  }

  const failed = results.filter((r) => !r.ok)
  console.log('\n────────────────────────────────────')
  console.log(`Results: ${results.length - failed.length}/${results.length} passed`)
  if (failed.length) {
    console.log('Failed:')
    failed.forEach((f) => console.log(`  - ${f.name}: ${f.detail}`))
    process.exit(1)
  }
  console.log(`Admin under test: ${adminUser?.username}`)
  process.exit(0)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
