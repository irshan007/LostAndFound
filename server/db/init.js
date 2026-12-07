import { connectMongoDB, disconnectMongoDB } from '../config/mongodb.js'
import Department from '../models/Department.js'
import User from '../models/User.js'
import Item from '../models/Item.js'
import ItemImage from '../models/ItemImage.js'

const CAMPUS_DEPARTMENTS = [
  'Library',
  'CSE',
  'Mechanical',
  'Electronics & Communication',
  'Civil Engineering',
  'Management Studies',
  'Science & Humanities',
  'Physical Education',
]

export const initDb = async () => {
  await connectMongoDB()

  console.log('🔄 Checking and initializing MongoDB collections & indexes...')

  await Promise.all([
    Department.createIndexes(),
    User.createIndexes(),
    Item.createIndexes(),
    ItemImage.createIndexes(),
  ])

  const deptCount = await Department.countDocuments()
  if (deptCount === 0) {
    console.log('🏛️ Initializing campus departments...')
    await Department.insertMany(
      CAMPUS_DEPARTMENTS.map((name) => ({ name })),
      { ordered: false }
    ).catch(() => {})
  }

  console.log('✅ MongoDB collections and indexes ready.')
}

if (process.argv[1]?.endsWith('init.js')) {
  initDb()
    .then(async () => {
      await disconnectMongoDB()
      process.exit(0)
    })
    .catch(async (err) => {
      console.error('❌ Error initializing MongoDB:', err)
      await disconnectMongoDB()
      process.exit(1)
    })
}

export default initDb
