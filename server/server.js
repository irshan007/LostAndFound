import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { initDb } from './db/init.js'
import authRoutes from './routes/authRoutes.js'
import itemRoutes from './routes/itemRoutes.js'
import adminRoutes from './routes/adminRoutes.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

// ─── Core Middleware ──────────────────────────────────────────────────────────
const clientOrigins = [
  process.env.CLIENT_URL || 'http://localhost:5173',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
]

app.use(
  cors({
    origin: (origin, callback) => {
      // allow requests with no origin (e.g. mobile apps, curl, postman)
      if (!origin || clientOrigins.includes(origin)) {
        return callback(null, true)
      }
      return callback(null, true) // permissive for local development
    },
    credentials: true,
  })
)

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// ─── Request Logger ──────────────────────────────────────────────────────────
app.use((req, res, next) => {
  const start = Date.now()
  res.on('finish', () => {
    const duration = Date.now() - start
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`)
  })
  next()
})

// ─── API Routes ──────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    service: 'Campus Lost & Found REST API',
    database: 'MySQL',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  })
})

app.use('/api/auth', authRoutes)
app.use('/api/items', itemRoutes)
app.use('/api/admin', adminRoutes)

// ─── 404 Handler ─────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint '${req.method} ${req.originalUrl}' does not exist.`,
  })
})

// ─── Central Error Handler ───────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err)
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'An unexpected internal server error occurred.',
  })
})

// ─── Database Migration & Server Start ───────────────────────────────────────
export const startServer = async () => {
  try {
    // Run migrations and ensure database tables and seed data exist
    await initDb()

    const serverInstance = app.listen(PORT, () => {
      console.log(`\n======================================================`)
      console.log(`🚀 Lost & Found Backend Server running on port ${PORT}`)
      console.log(`📡 Base URL: http://localhost:${PORT}/api`)
      console.log(`🩺 Health Check: http://localhost:${PORT}/api/health`)
      console.log(`======================================================\n`)
    })
    return serverInstance
  } catch (error) {
    console.error('Failed to start backend server:', error)
    process.exit(1)
  }
}

// Start automatically if executed directly via: node server.js
if (process.argv[1]?.endsWith('server.js')) {
  startServer()
}

export default app
