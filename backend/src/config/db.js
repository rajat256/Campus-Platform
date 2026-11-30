import mongoose from 'mongoose'
import { getMongoUri } from './environment.js'

mongoose.connection.on('error', (error) => {
  console.error(JSON.stringify({
    event: 'database_connection_error',
    errorName: error.name || 'Error',
    code: error.code || 'UNKNOWN'
  }))
})

mongoose.connection.on('disconnected', () => {
  console.warn(JSON.stringify({ event: 'database_disconnected' }))
})

export async function connectDatabase() {
  const uri = getMongoUri()

  if (!uri) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Production requires MONGO_URI or MONGODB_URI.')
    }
    console.warn('MongoDB is not configured; using the development in-memory store.')
    return false
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 4000,
      autoIndex: process.env.NODE_ENV !== 'production'
    })
    console.info(JSON.stringify({ event: 'database_connected', database: conn.connection.name }))
    return true
  } catch (error) {
    console.error(JSON.stringify({
      event: 'database_connection_failed',
      errorName: error.name || 'Error',
      code: error.code || 'UNKNOWN'
    }))
    throw new Error('Database connection could not be established.')
  }
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect()
  }
}

export function isDatabaseConnected() {
  if (mongoose.connection.readyState === 1) return true

  if (!getMongoUri() && process.env.NODE_ENV !== 'production') {
    return false
  }

  const error = new Error('Database temporarily unavailable.')
  error.statusCode = 503
  throw error
}

export default { connectDatabase, disconnectDatabase, isDatabaseConnected }
