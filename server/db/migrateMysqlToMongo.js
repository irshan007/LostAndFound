import dotenv from 'dotenv'
import { connectMongoDB, disconnectMongoDB } from '../config/mongodb.js'
import Department from '../models/Department.js'
import User from '../models/User.js'
import Item from '../models/Item.js'

dotenv.config()

let mysql
try {
  mysql = await import('mysql2/promise')
} catch {
  console.error(
    'mysql2 is not installed. This offline migration utility is optional.\n' +
      'Install temporarily with: npm install mysql2 --no-save'
  )
  process.exit(1)
}

/**
 * Reusable, idempotent, non-destructive migration script:
 * Reads existing MySQL tables (departments, users, items) and upserts them
 * into MongoDB while mapping old string IDs (USR-*, ITEM-*) to MongoDB ObjectIds.
 */
export const migrateMysqlToMongo = async () => {
  let mysqlConn = null

  try {
    const host = process.env.DB_HOST || 'localhost'
    const port = parseInt(process.env.DB_PORT || '3306', 10)
    const user = process.env.DB_USER || 'root'
    const password = process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : 'root'
    const database = process.env.DB_NAME || 'lostandfound'

    console.log(`🔌 Connecting to source MySQL (${host}:${port}/${database})...`)
    mysqlConn = await mysql.default.createConnection({ host, port, user, password, database })

    console.log('🔌 Connecting to destination MongoDB...')
    await connectMongoDB()

    await Promise.all([
      Department.createIndexes(),
      User.createIndexes(),
      Item.createIndexes(),
    ])

    // 1. Read all source records from MySQL
    const [mysqlDepts] = await mysqlConn.query('SELECT id, name, created_at FROM departments ORDER BY id ASC')
    const [mysqlUsers] = await mysqlConn.query(
      'SELECT id, username, name, email, password, role, department, staff_id, phone, avatar_initials, created_at FROM users ORDER BY created_at ASC'
    )
    const [mysqlItems] = await mysqlConn.query(
      'SELECT id, title, description, location, department, date, status, category, image_url, posted_by, created_at, updated_at FROM items ORDER BY created_at ASC'
    )

    console.log(
      `📊 Source MySQL counts -> departments: ${mysqlDepts.length}, users: ${mysqlUsers.length}, items: ${mysqlItems.length}`
    )

    // 2. Migrate Departments (idempotent upsert by name)
    for (const dept of mysqlDepts) {
      await Department.updateOne(
        { name: dept.name.trim() },
        {
          $setOnInsert: {
            name: dept.name.trim(),
            createdAt: dept.created_at ? new Date(dept.created_at) : new Date(),
            updatedAt: dept.created_at ? new Date(dept.created_at) : new Date(),
          },
        },
        { upsert: true, timestamps: false }
      )
    }

    // 3. Migrate Users (idempotent upsert by legacyId/username, preserving bcrypt password hashes & timestamps)
    const userIdMap = new Map()
    for (const u of mysqlUsers) {
      const cleanUsername = u.username.trim().toLowerCase()
      const cleanEmail = u.email.trim().toLowerCase()

      const existing = await User.findOne({
        $or: [{ legacyId: u.id }, { username: cleanUsername }, { email: cleanEmail }],
      }).select('_id')

      if (existing) {
        userIdMap.set(u.id, existing._id)
        continue
      }

      const created = await User.create({
        legacyId: u.id,
        username: cleanUsername,
        name: u.name.trim(),
        email: cleanEmail,
        password: u.password, // preserved bcrypt hash
        role: u.role,
        department: u.department || 'General',
        staffId: u.staff_id || null,
        phone: u.phone || null,
        avatarInitials: u.avatar_initials || 'U',
        createdAt: u.created_at ? new Date(u.created_at) : new Date(),
        updatedAt: u.created_at ? new Date(u.created_at) : new Date(),
      })

      userIdMap.set(u.id, created._id)
    }

    // 4. Migrate Items (idempotent upsert by legacyId, mapping posted_by -> ObjectId)
    for (const item of mysqlItems) {
      const mappedPostedBy = item.posted_by ? userIdMap.get(item.posted_by) || null : null

      await Item.updateOne(
        { legacyId: item.id },
        {
          $setOnInsert: {
            legacyId: item.id,
            title: item.title.trim(),
            description: item.description || '',
            location: item.location.trim(),
            department: item.department.trim(),
            date: item.date ? new Date(item.date) : new Date(),
            status: (item.status || 'active').toLowerCase(),
            category: item.category || 'General',
            imageUrl: item.image_url || null,
            postedBy: mappedPostedBy,
            createdAt: item.created_at ? new Date(item.created_at) : new Date(),
            updatedAt: item.updated_at ? new Date(item.updated_at) : new Date(),
          },
        },
        { upsert: true, timestamps: false }
      )
    }

    // 5. Verify counts and relationships
    const [mongoDeptCount, mongoUserCount, mongoItemCount, populatedItemsCount] = await Promise.all([
      Department.countDocuments(),
      User.countDocuments(),
      Item.countDocuments(),
      Item.countDocuments({ postedBy: { $ne: null } }),
    ])

    console.log(
      `✅ Destination MongoDB counts -> departments: ${mongoDeptCount}, users: ${mongoUserCount}, items: ${mongoItemCount} (with postedBy ref: ${populatedItemsCount})`
    )

    return {
      source: {
        departments: mysqlDepts.length,
        users: mysqlUsers.length,
        items: mysqlItems.length,
      },
      destination: {
        departments: mongoDeptCount,
        users: mongoUserCount,
        items: mongoItemCount,
        itemsWithPostedByRef: populatedItemsCount,
      },
    }
  } finally {
    if (mysqlConn) await mysqlConn.end()
    await disconnectMongoDB()
  }
}

if (process.argv[1]?.endsWith('migrateMysqlToMongo.js')) {
  migrateMysqlToMongo()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('❌ Migration failed:', err)
      process.exit(1)
    })
}

export default migrateMysqlToMongo
