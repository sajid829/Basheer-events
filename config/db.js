/**
 * Database Connection Configuration
 * Connects to MongoDB Atlas using Mongoose.
 * Provides clear logging and graceful resilience if credentials are not yet configured.
 */

const mongoose = require('mongoose');

let isConnected = false;

async function connectDB() {
  const uri = process.env.MONGODB_URI;

  // Check if URI is missing or contains template placeholder
  if (!uri || uri.includes('placeholder_user') || uri.includes('your_username')) {
    console.warn('\n=============================================================');
    console.warn('⚠️  MONGODB_URI contains placeholder values.');
    console.warn('👉  The catalog is running in resilient Local Storage mode.');
    console.warn('👉  To connect to MongoDB Atlas, add your connection string to .env');
    console.warn('=============================================================\n');
    return false;
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000 // Quick timeout so server starts without hanging
    });

    isConnected = true;
    console.log(`\n✅ MongoDB Atlas Connected: ${conn.connection.host}`);
    console.log(`📦 Database: ${conn.connection.name}\n`);
    return true;
  } catch (error) {
    console.warn('\n=============================================================');
    console.warn('⚠️  Could not connect to MongoDB Atlas:', error.message);
    console.warn('👉  Running with local fallback catalog so your site remains online.');
    console.warn('👉  Check your internet connection and MongoDB Atlas IP whitelist (0.0.0.0/0).');
    console.warn('=============================================================\n');
    isConnected = false;
    return false;
  }
}

function getIsConnected() {
  return isConnected && mongoose.connection.readyState === 1;
}

module.exports = {
  connectDB,
  getIsConnected
};
