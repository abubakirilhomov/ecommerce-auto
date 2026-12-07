import mongoose from 'mongoose';

const CONNECTION_TIMEOUT_MS = 10000;

/**
 * Connects to MongoDB when a URI is configured. An empty URI explicitly means
 * that the server should keep using its local JSON database.
 * @param {string} [uri]
 * @returns {Promise<boolean>} true when MongoDB is active, false for JSON fallback
 */
export async function connectDatabase(uri = process.env.MONGODB_URI) {
  const connectionString = String(uri || '').trim();
  if (!connectionString) return false;

  await mongoose.connect(connectionString, {
    serverSelectionTimeoutMS: CONNECTION_TIMEOUT_MS,
  });
  return true;
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

export { mongoose };
