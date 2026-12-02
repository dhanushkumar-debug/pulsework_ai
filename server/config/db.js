import mongoose from 'mongoose'

function getMongoUri() {
  if (process.env.MONGODB_URI) {
    return process.env.MONGODB_URI
  }

  const username = process.env.MONGODB_USERNAME
  const password = process.env.MONGODB_PASSWORD
  const host = process.env.MONGODB_HOST

  if (username && password && host) {
    return `mongodb+srv://${encodeURIComponent(username)}:${encodeURIComponent(password)}@${host}/?retryWrites=true&w=majority`
  }

  throw new Error('Missing MONGODB_URI environment variable.')
}

export async function connectDB() {
  const uri = getMongoUri()
  const dbName = process.env.MONGODB_DB_NAME || 'pulseworks'

  await mongoose.connect(uri, {
    dbName,
    serverSelectionTimeoutMS: 10000,
  })

  return mongoose.connection
}
