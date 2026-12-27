import mongoose from 'mongoose'

const DB_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
}

export function getDatabaseStatus() {
  return DB_STATES[mongoose.connection.readyState] || 'unknown'
}

/**
 * Connects to MongoDB using MONGO_URI when configured.
 */
export async function connectDB() {
  const mongoUri = process.env.MONGO_URI

  if (!mongoUri) {
    console.warn('[DB] MONGO_URI is not set; skipping MongoDB connection.')
    return false
  }

  try {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 })
    console.log(`[DB] Connected to MongoDB: ${mongoose.connection.host}`)
    return true
  } catch (error) {
    console.error(`[DB] MongoDB connection failed: ${error.message}`)
    return false
  }
}
