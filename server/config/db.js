import mysql from 'mysql2/promise'
import dotenv from 'dotenv'

dotenv.config()

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  database: process.env.DB_NAME || 'lostandfound',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : 'root',
  waitForConnections: true,
  connectionLimit: 20,
  queueLimit: 0,
  dateStrings: true,
})

/**
 * Executes a SQL query with support for both MySQL '?' and PostgreSQL '$1, $2...' parameter styles.
 * Returns an object with `{ rows, fields, insertId, affectedRows, raw }` to remain 100% compatible
 * with callers expecting a PostgreSQL-like `{ rows }` result.
 */
export const query = async (sql, params = []) => {
  let formattedSql = sql
  let formattedParams = params

  if (/\$\d+/.test(sql) && Array.isArray(params)) {
    const newParams = []
    formattedSql = sql.replace(/\$(\d+)/g, (_, indexStr) => {
      const idx = parseInt(indexStr, 10) - 1
      newParams.push(params[idx])
      return '?'
    })
    formattedParams = newParams
  }

  const [rows, fields] = await pool.query(formattedSql, formattedParams)

  return {
    rows: Array.isArray(rows) ? rows : [],
    fields,
    insertId: rows && typeof rows === 'object' ? rows.insertId : undefined,
    affectedRows: rows && typeof rows === 'object' ? rows.affectedRows : undefined,
    raw: rows,
  }
}

export default pool
