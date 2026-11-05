/**
 * Database Seed Script
 * Pre-populates the database with 60+ high-quality photos across the 6 categories.
 * Run anytime with: npm run seed
 */

require('dotenv').config();
const mongoose = require('mongoose');
const Photo = require('../models/Photo');
const fallbackPhotos = require('../data/fallbackPhotos');

async function runSeed() {
  console.log('🌸 Starting Guntur Flowers database seed...');
  const uri = process.env.MONGODB_URI;

  if (!uri || uri.includes('placeholder_user') || uri.includes('your_username')) {
    console.log('ℹ️  MONGODB_URI is currently set to placeholder in .env.');
    console.log('ℹ️  Your application automatically uses the local fallback catalog (data/fallbackPhotos.js).');
    console.log('👉  To seed MongoDB Atlas, configure your MONGODB_URI in .env first and rerun: npm run seed');
    process.exit(0);
  }

  try {
    await mongoose.connect(uri);
    console.log('Connected to MongoDB Atlas.');

    const existingCount = await Photo.countDocuments();
    console.log(`Current photos in database: ${existingCount}`);

    // Ask or clear or append
    console.log(`Inserting ${fallbackPhotos.length} high-resolution floral photos...`);
    await Photo.insertMany(fallbackPhotos);

    const newTotal = await Photo.countDocuments();
    console.log(`🎉 Database seed complete! Total photos in catalog: ${newTotal}`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('❌ Error during seeding:', err.message);
    process.exit(1);
  }
}

runSeed();
