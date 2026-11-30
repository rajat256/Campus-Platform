import mongoose from 'mongoose'

let isConnected = false

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI

  if (!uri) {
    console.warn('⚠️  MONGODB_URI environment variable is not configured.')
    return false
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 4000
    })
    isConnected = true
    console.log(`✅ MongoDB connected: ${conn.connection.host}`)

    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err.message)
    })

    mongoose.connection.on('disconnected', () => {
      console.warn('MongoDB disconnected')
      isConnected = false
    })

    return true
  } catch (err) {
    console.warn(`MongoDB connection failed (${err.name || 'unknown error'}). Check MONGODB_URI and network access.`)
    return false
  }
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect()
  }
  isConnected = false
}

export function isDatabaseConnected() {
  return isConnected && mongoose.connection.readyState === 1
}

export default { connectDatabase, disconnectDatabase, isDatabaseConnected }
