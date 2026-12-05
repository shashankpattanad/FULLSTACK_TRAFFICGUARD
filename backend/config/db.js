const mongoose = require("mongoose");

let cachedPromise = null;

/**
 * Connects to MongoDB Atlas and reuses the connection across serverless invocations.
 */
async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri || mongoUri.includes("<username>")) {
    throw new Error(
      "MONGO_URI is not configured yet. Please set MONGO_URI in .env or Vercel Environment Variables."
    );
  }

  if (!cachedPromise) {
    cachedPromise = mongoose.connect(mongoUri).then((m) => {
      console.log(`MongoDB Connected: ${m.connection.host}`);
      return m.connection;
    });
  }

  return cachedPromise;
}

module.exports = connectDB;
