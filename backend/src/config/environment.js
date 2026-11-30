export function getMongoUri() {
  return process.env.MONGODB_URI?.trim() || process.env.MONGO_URI?.trim() || ''
}

export function getClientOrigin() {
  return process.env.CLIENT_ORIGIN?.trim() || process.env.CLIENT_URL?.trim() || ''
}
