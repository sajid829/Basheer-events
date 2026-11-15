/**
 * Database Connection Configuration
 * Connects to MongoDB Atlas using Mongoose.
 *
 * Vercel behaviour: if the connection fails on Vercel the error is re-thrown so
 * the request pipeline renders the error page instead of silently serving stale
 * local data.  On local development the original resilient fallback is preserved.
 */

const mongoose = require('mongoose');

let isConnected = false;

async function connectDB() {
  const uri = process.env.MONGODB_URI;

  // Check if URI is missing or still contains template placeholder values
  if (!uri || uri.includes('placeholder_user') || uri.includes('your_username')) {
    const msg = 'MONGODB_URI is not configured. Add your MongoDB Atlas connection string.';
    if (process.env.VERCEL) {
      throw new Error(msg);
    }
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
    // On Vercel: surface the error so the request gets an error page, not silent fallback
    if (process.env.VERCEL) {
      throw new Error(`MongoDB connection failed: ${error.message}`);
    }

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
