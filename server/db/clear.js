import pool, { query } from '../config/db.js'

export const clearAllData = async () => {
  try {
    console.log('🧹 Clearing all data from MySQL database...')

    // Disable foreign key checks to allow clean truncation
    await query('SET FOREIGN_KEY_CHECKS = 0')

    await query('TRUNCATE TABLE items')
    console.log('  ✔ Cleared items table')

    await query('TRUNCATE TABLE users')
    console.log('  ✔ Cleared users table')

    await query('TRUNCATE TABLE departments')
    console.log('  ✔ Cleared departments table')

    // Re-enable foreign key checks
    await query('SET FOREIGN_KEY_CHECKS = 1')

    console.log('✨ All tables have been successfully cleared and are ready for your data!')
  } catch (error) {
    console.error('❌ Error clearing database:', error.message)
    throw error
  } finally {
    await pool.end()
  }
}

if (process.argv[1]?.endsWith('clear.js')) {
  clearAllData()
    .then(() => process.exit(0))
    .catch(() => process.exit(1))
}

export default clearAllData

