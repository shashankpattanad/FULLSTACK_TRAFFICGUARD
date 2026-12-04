const mongoose = require("mongoose");

/**
 * Connects the Express backend to MongoDB Atlas using MONGO_URI from .env.
 */
async function connectDB() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri || mongoUri.includes("<username>")) {
    throw new Error(
      "MONGO_URI is not configured yet. Please paste your MongoDB Atlas connection string in backend/.env"
    );
  }

  const conn = await mongoose.connect(mongoUri);
  console.log(`MongoDB Connected: ${conn.connection.host}`);
}

module.exports = connectDB;
