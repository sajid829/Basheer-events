/**
 * One-time Demo Photo Cleanup Script
 *
 * Connects to MongoDB via process.env.MONGODB_URI and inspects the `photos` collection.
 * Targets ONLY demo photos where `cloudinaryPublicId` is null (never real Cloudinary uploads).
 *
 * Usage:
 *   node clean-demo.js           # Preview only (deletes nothing)
 *   node clean-demo.js --confirm # Permanently deletes demo documents (cloudinaryPublicId === null)
 */

require('dotenv').config();
const mongoose = require('mongoose');
const Photo = require('./models/Photo');

async function main() {
  const uri = process.env.MONGODB_URI;
  const isConfirmed = process.argv.includes('--confirm');

  if (!uri) {
    console.error('Error: MONGODB_URI is not set in environment variables.');
    process.exit(1);
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    console.log('Connected to MongoDB.');

    // Demo photos always have cloudinaryPublicId === null.
    // Real uploaded photos always have a non-empty string cloudinaryPublicId.
    const demoFilter = { cloudinaryPublicId: null };
    const realFilter = {
      cloudinaryPublicId: { $type: 'string', $nin: ['', 'null'] }
    };

    const demoCount = await Photo.countDocuments(demoFilter);
    const realCount = await Photo.countDocuments(realFilter);

    console.log('---------------------------------------------');
    console.log(`Demo photos found (cloudinaryPublicId: null): ${demoCount}`);
    console.log(`Real uploaded photos found (has public ID)  : ${realCount}`);
    console.log('---------------------------------------------');

    if (!isConfirmed) {
      console.log('Preview mode: no documents were deleted.');
      if (demoCount > 0) {
        console.log('Run with --confirm to delete the demo photos:');
        console.log('  node clean-demo.js --confirm');
      } else {
        console.log('Nothing to clean.');
      }
    } else {
      if (demoCount === 0) {
        console.log('No demo photos (cloudinaryPublicId: null) found. Nothing deleted.');
      } else {
        const result = await Photo.deleteMany(demoFilter);
        console.log(`Deleted ${result.deletedCount} demo photo(s) with cloudinaryPublicId: null.`);
        console.log(`Real uploaded photos untouched: ${realCount}`);
      }
    }

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Failed to run clean-demo.js:', err.message);
    try { await mongoose.disconnect(); } catch (_) {}
    process.exit(1);
  }
}

main();
