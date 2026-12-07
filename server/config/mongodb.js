import mongoose from 'mongoose'
import dotenv from 'dotenv'

dotenv.config()

const DEFAULT_MONGODB_URI = 'mongodb://127.0.0.1:27017/lostandfound'

let listenersRegistered = false

/**
 * Connects to MongoDB (local or Atlas) using Mongoose.
 * Reads MONGODB_URI from environment variables, falling back to local MongoDB.
 */
export const connectMongoDB = async (uriOverride) => {
  const isProduction = process.env.NODE_ENV === 'production'
  const configuredUri = uriOverride || process.env.MONGODB_URI

  if (isProduction && !configuredUri) {
    throw new Error('MONGODB_URI environment variable is required in production.')
  }

  const uri = configuredUri || DEFAULT_MONGODB_URI

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection
  }

  if (!listenersRegistered) {
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err.message)
    })

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️ MongoDB disconnected.')
    })

    listenersRegistered = true
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    })
    const safeHost = mongoose.connection.host || '127.0.0.1'
    const dbName = mongoose.connection.name || 'lostandfound'
    console.log(`✅ Connected to MongoDB (${safeHost}/${dbName})`)
    return mongoose.connection
  } catch (error) {
    console.error('❌ Failed to connect to MongoDB:', error.message)
    throw error
  }
}

/**
 * Gracefully closes the active MongoDB connection.
 */
export const disconnectMongoDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect()
  }
}

export default connectMongoDB
