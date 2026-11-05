/**
 * Photo Service
 * Unified service layer for querying and managing photos.
 * Interacts with MongoDB Atlas when connected, or falls back to persistent local storage.
 */

const fs = require('fs');
const path = require('path');
const Photo = require('../models/Photo');
const { getIsConnected } = require('../config/db');
const { deleteImage } = require('../config/cloudinary');
const fallbackPhotos = require('../data/fallbackPhotos');

const localDataPath = path.join(__dirname, '..', 'data', 'localPhotos.json');

// Initialize local JSON storage if not exists
function getLocalPhotos() {
  if (fs.existsSync(localDataPath)) {
    try {
      const content = fs.readFileSync(localDataPath, 'utf8');
      return JSON.parse(content);
    } catch (e) {
      console.warn('Error reading localPhotos.json, resetting to fallback dataset.');
    }
  }

  // Populate from fallback dataset
  const initial = fallbackPhotos.map((p, idx) => ({
    _id: 'local_' + (idx + 1),
    id: 'local_' + (idx + 1),
    title: p.title,
    category: p.category,
    imageUrl: p.imageUrl,
    cloudinaryPublicId: null,
    description: p.description,
    tags: p.tags || [],
    createdAt: p.createdAt || new Date()
  }));

  saveLocalPhotos(initial);
  return initial;
}

function saveLocalPhotos(photos) {
  try {
    const dir = path.dirname(localDataPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(localDataPath, JSON.stringify(photos, null, 2), 'utf8');
  } catch (e) {
    console.error('Error saving localPhotos.json:', e.message);
  }
}

/**
 * Get count of photos for each category
 */
async function getCategoryCounts() {
  if (getIsConnected()) {
    try {
      const counts = await Photo.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } }
      ]);
      const result = {};
      counts.forEach(item => {
        result[item._id] = item.count;
      });
      return result;
    } catch (err) {
      console.warn('Error getting category counts from MongoDB:', err.message);
    }
  }

  // Fallback
  const photos = getLocalPhotos();
  const result = {};
  photos.forEach(p => {
    result[p.category] = (result[p.category] || 0) + 1;
  });
  return result;
}

/**
 * Get photos by category with search, sort, and pagination
 */
async function getPhotosByCategory(category, options = {}) {
  const page = parseInt(options.page, 10) || 1;
  const limit = parseInt(options.limit, 10) || 20;
  const search = (options.search || '').trim().toLowerCase();
  const sort = options.sort || 'newest';
  const skip = (page - 1) * limit;

  if (getIsConnected()) {
    try {
      const query = { category };

      if (search) {
        query.$or = [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { tags: { $in: [new RegExp(search, 'i')] } }
        ];
      }

      let sortOption = { createdAt: -1 };
      if (sort === 'oldest') sortOption = { createdAt: 1 };
      if (sort === 'title') sortOption = { title: 1 };

      const totalPhotos = await Photo.countDocuments(query);
      const totalPages = Math.ceil(totalPhotos / limit);
      const photos = await Photo.find(query)
        .sort(sortOption)
        .skip(skip)
        .limit(limit)
        .lean();

      return {
        photos: photos.map(p => ({ ...p, id: p._id.toString() })),
        totalPhotos,
        totalPages,
        currentPage: page,
        hasMore: page < totalPages
      };
    } catch (err) {
      console.warn('Error querying MongoDB, falling back to local photos:', err.message);
    }
  }

  // Local JSON fallback
  let photos = getLocalPhotos().filter(p => p.category === category);

  if (search) {
    photos = photos.filter(p => {
      const titleMatch = (p.title || '').toLowerCase().includes(search);
      const descMatch = (p.description || '').toLowerCase().includes(search);
      const tagsMatch = (p.tags || []).some(t => t.toLowerCase().includes(search));
      return titleMatch || descMatch || tagsMatch;
    });
  }

  if (sort === 'oldest') {
    photos.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  } else if (sort === 'title') {
    photos.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
  } else {
    // Newest first
    photos.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  const totalPhotos = photos.length;
  const totalPages = Math.ceil(totalPhotos / limit);
  const pagedPhotos = photos.slice(skip, skip + limit);

  return {
    photos: pagedPhotos,
    totalPhotos,
    totalPages,
    currentPage: page,
    hasMore: page < totalPages
  };
}

/**
 * Get all photos across all categories (used in Admin panel)
 */
async function getAllPhotos(options = {}) {
  const page = parseInt(options.page, 10) || 1;
  const limit = parseInt(options.limit, 10) || 50;
  const category = (options.category || '').trim();
  const search = (options.search || '').trim().toLowerCase();
  const skip = (page - 1) * limit;

  if (getIsConnected()) {
    try {
      const query = {};
      if (category && category !== 'all') {
        query.category = category;
      }
      if (search) {
        query.$or = [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { tags: { $in: [new RegExp(search, 'i')] } }
        ];
      }

      const totalPhotos = await Photo.countDocuments(query);
      const totalPages = Math.ceil(totalPhotos / limit);
      const photos = await Photo.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean();

      return {
        photos: photos.map(p => ({ ...p, id: p._id.toString() })),
        totalPhotos,
        totalPages,
        currentPage: page
      };
    } catch (err) {
      console.warn('Error querying MongoDB for admin photos:', err.message);
    }
  }

  // Fallback
  let photos = getLocalPhotos();
  if (category && category !== 'all') {
    photos = photos.filter(p => p.category === category);
  }
  if (search) {
    photos = photos.filter(p => {
      const matchTitle = (p.title || '').toLowerCase().includes(search);
      const matchDesc = (p.description || '').toLowerCase().includes(search);
      return matchTitle || matchDesc;
    });
  }

  photos.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const totalPhotos = photos.length;
  const totalPages = Math.ceil(totalPhotos / limit);
  const pagedPhotos = photos.slice(skip, skip + limit);

  return {
    photos: pagedPhotos,
    totalPhotos,
    totalPages,
    currentPage: page
  };
}

/**
 * Add multiple photos (Batch upload)
 */
async function addPhotos(photosData) {
  if (!photosData || photosData.length === 0) return [];

  if (getIsConnected()) {
    try {
      const inserted = await Photo.insertMany(photosData);
      return inserted.map(p => ({ ...p.toObject(), id: p._id.toString() }));
    } catch (err) {
      console.warn('Error saving photos to MongoDB:', err.message);
    }
  }

  // Fallback to local storage
  const photos = getLocalPhotos();
  const created = photosData.map(p => {
    const id = 'local_' + Date.now() + '_' + Math.round(Math.random() * 1000);
    return {
      _id: id,
      id: id,
      title: p.title || 'Floral Masterpiece',
      category: p.category,
      imageUrl: p.imageUrl,
      cloudinaryPublicId: p.cloudinaryPublicId || null,
      description: p.description || '',
      tags: p.tags || [],
      createdAt: p.createdAt || new Date()
    };
  });

  photos.unshift(...created);
  saveLocalPhotos(photos);
  return created;
}

/**
 * Delete a photo by ID
 */
async function deletePhoto(photoId) {
  let photoToDelete = null;

  if (getIsConnected()) {
    try {
      photoToDelete = await Photo.findById(photoId);
      if (photoToDelete) {
        await Photo.findByIdAndDelete(photoId);
        await deleteImage(photoToDelete.cloudinaryPublicId, photoToDelete.imageUrl);
        return true;
      }
    } catch (err) {
      console.warn('Error deleting photo from MongoDB:', err.message);
    }
  }

  // Fallback to local storage
  const photos = getLocalPhotos();
  const index = photos.findIndex(p => p.id === photoId || p._id === photoId);
  if (index !== -1) {
    photoToDelete = photos[index];
    photos.splice(index, 1);
    saveLocalPhotos(photos);
    await deleteImage(photoToDelete.cloudinaryPublicId, photoToDelete.imageUrl);
    return true;
  }

  return false;
}

/**
 * Seed database with initial fallback photos if empty
 */
async function seedDatabaseIfEmpty() {
  if (getIsConnected()) {
    try {
      const count = await Photo.countDocuments();
      if (count === 0) {
        console.log('🌱 Seeding MongoDB Atlas with initial floral photo collection...');
        await Photo.insertMany(fallbackPhotos);
        console.log(`✅ Successfully seeded ${fallbackPhotos.length} photos into MongoDB Atlas!`);
      }
    } catch (err) {
      console.warn('Error checking/seeding MongoDB Atlas:', err.message);
    }
  }
}

module.exports = {
  getCategoryCounts,
  getPhotosByCategory,
  getAllPhotos,
  addPhotos,
  deletePhoto,
  seedDatabaseIfEmpty,
  getLocalPhotos
};
