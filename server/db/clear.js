import { connectMongoDB, disconnectMongoDB } from '../config/mongodb.js'
import Department from '../models/Department.js'
import User from '../models/User.js'
import Item from '../models/Item.js'
import ItemImage from '../models/ItemImage.js'

/**
 * Destructive database clear utility.
 * Protected against accidental execution: requires `--confirm` flag or `CONFIRM_CLEAR=true`.
 */
export const clearAllData = async () => {
  if (process.env.NODE_ENV === 'production' && process.env.ALLOW_PRODUCTION_CLEAR !== 'true') {
    console.error(
      '🛑 Aborted: clear-db is blocked in production unless ALLOW_PRODUCTION_CLEAR=true is explicitly set.'
    )
    process.exit(1)
  }

  const confirmed =
    process.argv.includes('--confirm') || process.env.CONFIRM_CLEAR === 'true'

  if (!confirmed) {
    console.error(
      '🛑 Aborted: clear-db is destructive. Re-run with `--confirm` (e.g. `npm run clear-db -- --confirm`) to proceed.'
    )
    process.exit(1)
  }

  try {
    await connectMongoDB()
    console.log('🧹 Clearing all data from MongoDB database...')

    await Item.deleteMany({})
    console.log('  ✔ Cleared items collection')

    await ItemImage.deleteMany({})
    console.log('  ✔ Cleared itemimages collection')

    await User.deleteMany({})
    console.log('  ✔ Cleared users collection')

    await Department.deleteMany({})
    console.log('  ✔ Cleared departments collection')

    console.log('✨ All MongoDB collections have been cleared.')
  } catch (error) {
    console.error('❌ Error clearing MongoDB database:', error.message)
    throw error
  } finally {
    await disconnectMongoDB()
  }
}

if (process.argv[1]?.endsWith('clear.js')) {
  clearAllData()
    .then(() => process.exit(0))
    .catch(() => process.exit(1))
}

export default clearAllData
