import bcrypt from 'bcryptjs'
import { connectMongoDB, disconnectMongoDB } from '../config/mongodb.js'
import Department from '../models/Department.js'
import User from '../models/User.js'
import Item from '../models/Item.js'

/**
 * Development/test-only idempotent seed script.
 * Refuses to run in production and requires DEV_SEED_PASSWORD (>= 8 chars).
 */
export const seedDb = async () => {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Refusing to run dev seed script in production environment.')
  }

  const rawPassword = process.env.DEV_SEED_PASSWORD
  if (!rawPassword || rawPassword.length < 8) {
    throw new Error(
      'Set DEV_SEED_PASSWORD (at least 8 characters) in your environment before running seed-db.'
    )
  }

  try {
    await connectMongoDB()

    const seedDepts = [
      'Library',
      'CSE',
      'Mechanical',
      'Electronics & Communication',
      'Civil Engineering',
      'Management Studies',
      'Science & Humanities',
      'Physical Education',
    ]

    for (const name of seedDepts) {
      await Department.updateOne({ name }, { $setOnInsert: { name } }, { upsert: true })
    }

    const passwordHash = await bcrypt.hash(rawPassword, 12)

    const devUsers = [
      {
        username: 'dev_cse_head',
        name: 'CSE Department Head (Dev)',
        email: 'dev.cse.head@example.edu',
        password: passwordHash,
        role: 'dept_head',
        department: 'CSE',
        avatarInitials: 'CH',
      },
      {
        username: 'dev_lib_head',
        name: 'Library Department Head (Dev)',
        email: 'dev.lib.head@example.edu',
        password: passwordHash,
        role: 'dept_head',
        department: 'Library',
        avatarInitials: 'LH',
      },
      {
        username: 'dev_student',
        name: 'Campus Student (Dev)',
        email: 'dev.student@example.edu',
        password: passwordHash,
        role: 'student',
        department: 'CSE',
        avatarInitials: 'CS',
      },
    ]

    const userMap = new Map()
    for (const u of devUsers) {
      const doc = await User.findOneAndUpdate(
        { username: u.username },
        { $setOnInsert: u },
        { upsert: true, new: true }
      )
      userMap.set(u.username, doc._id)
    }

    const existingItems = await Item.countDocuments()
    if (existingItems === 0) {
      await Item.insertMany([
        {
          title: 'Dev Sample — USB-C Charger',
          description: 'Pickup Block: CSE Department Office',
          location: 'CSE Block — Lab 1',
          department: 'CSE',
          status: 'active',
          category: 'Electronics',
          postedBy: userMap.get('dev_cse_head') || null,
        },
        {
          title: 'Dev Sample — Spiral Notebook',
          description: 'Pickup Block: Main Library Helpdesk',
          location: 'Main Library — 2nd Floor',
          department: 'Library',
          status: 'active',
          category: 'General',
          postedBy: userMap.get('dev_lib_head') || null,
        },
      ])
    }

    console.log('✅ Development seed data ready.')
  } finally {
    await disconnectMongoDB()
  }
}

if (process.argv[1]?.endsWith('seed.js')) {
  seedDb()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('❌ Seed failed:', err.message)
      process.exit(1)
    })
}

export default seedDb
