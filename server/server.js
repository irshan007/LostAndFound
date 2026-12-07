import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import { connectMongoDB } from './config/mongodb.js'
import { initDb } from './db/init.js'
import authRoutes from './routes/authRoutes.js'
import itemRoutes from './routes/itemRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
import imageRoutes from './routes/imageRoutes.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000
const isProduction = process.env.NODE_ENV === 'production'

app.set('trust proxy', 1)
app.disable('x-powered-by')

if (isProduction) {
  const missingEnv = ['JWT_SECRET', 'MONGODB_URI', 'CLIENT_URL'].filter((key) => !process.env[key]?.trim())
  if (missingEnv.length > 0) {
    console.error(`❌ Missing required production environment variables: ${missingEnv.join(', ')}`)
    process.exit(1)
  }
} else if (!process.env.JWT_SECRET) {
  console.warn('⚠️ JWT_SECRET is missing. Set it in server/.env before authenticating.')
}

// ─── Security Headers ────────────────────────────────────────────────────────
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.setHeader('X-DNS-Prefetch-Control', 'off')
  if (isProduction) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
  }
  next()
})

// ─── Core Middleware ──────────────────────────────────────────────────────────
const configuredOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean)

const clientOrigins = isProduction
  ? configuredOrigins
  : Array.from(new Set([...configuredOrigins, 'http://localhost:5173', 'http://127.0.0.1:5173']))

app.use(
  cors({
    origin: (origin, callback) => {
      // Non-browser / same-origin / health check requests may omit Origin
      if (!origin) return callback(null, true)
      const normalizedOrigin = origin.replace(/\/+$/, '')
      if (clientOrigins.includes(normalizedOrigin)) return callback(null, true)
      if (!isProduction) {
        console.warn(`CORS allowing unlisted origin in development: ${origin}`)
        return callback(null, true)
      }
      const corsErr = new Error('Not allowed by CORS')
      corsErr.status = 403
      return callback(corsErr)
    },
    credentials: true,
  })
)

app.use(express.json({ limit: '100kb' }))
app.use(express.urlencoded({ extended: true, limit: '100kb' }))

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
  const mongoState = mongoose.connection.readyState
  const mongoReady = mongoState === 1
  res.status(mongoReady ? 200 : 503).json({
    status: mongoReady ? 'healthy' : 'degraded',
    service: 'Campus Lost & Found REST API',
    database: 'MongoDB',
    mongoConnected: mongoReady,
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  })
})

app.use('/api/auth', authRoutes)
app.use('/api/items', itemRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/images', imageRoutes)

// ─── 404 Handler ─────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint '${req.method} ${req.originalUrl}' does not exist.`,
  })
})

// ─── Central Error Handler ───────────────────────────────────────────────────
app.use((err, req, res, next) => {
  const status = err.status || 500
  if (status >= 500) {
    console.error('Unhandled server error:', err)
  }
  const safeMessage =
    isProduction && status >= 500
      ? 'An unexpected internal server error occurred.'
      : err.message || 'An unexpected internal server error occurred.'

  res.status(status).json({
    success: false,
    message: safeMessage,
  })
})

// ─── Database Connection, Initialization & Server Start ───────────────────────
export const startServer = async () => {
  try {
    await connectMongoDB()
    await initDb()

    const serverInstance = app.listen(PORT, () => {
      console.log(`\n======================================================`)
      console.log(`🚀 Lost & Found Backend Server running on port ${PORT}`)
      console.log(`📡 Base URL: http://localhost:${PORT}/api`)
      console.log(`🩺 Health Check: http://localhost:${PORT}/api/health`)
      console.log(`======================================================\n`)
    })

    serverInstance.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`❌ Port ${PORT} is already in use. Stop the other process or change PORT.`)
      } else {
        console.error('Server listen error:', err)
      }
      process.exit(1)
    })

    const shutdown = async (signal) => {
      console.log(`\n${signal} received. Shutting down gracefully...`)
      serverInstance.close(async () => {
        try {
          await mongoose.connection.close()
        } catch {
          /* ignore */
        }
        process.exit(0)
      })
    }
    process.on('SIGINT', () => shutdown('SIGINT'))
    process.on('SIGTERM', () => shutdown('SIGTERM'))

    return serverInstance
  } catch (error) {
    console.error('Failed to start backend server:', error)
    process.exit(1)
  }
}

if (process.argv[1]?.endsWith('server.js')) {
  startServer()
}

export default app
