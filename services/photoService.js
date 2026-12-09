/**
 * Photo Service
 * Unified service layer for querying and managing photos.
 *
 * On Vercel (process.env.VERCEL is set): MongoDB is the only data source.
 *   If the DB is not connected, functions throw so the caller renders an error page.
 *
 * In local development: uses localPhotos.json only if present (never seeds demo photos).
 * Cloudinary is the only image store.
 */

const fs   = require('fs');
const path = require('path');
const Photo = require('../models/Photo');
const { getIsConnected } = require('../config/db');
const { deleteImage }    = require('../config/cloudinary');

const localDataPath = path.join(__dirname, '..', 'data', 'localPhotos.json');
const IS_VERCEL = !!process.env.VERCEL;

// ─── Local-JSON helpers (dev only, never auto-seeds demo photos) ──────────────

function getLocalPhotos() {
  if (IS_VERCEL) throw new Error('Database not connected.');

  if (fs.existsSync(localDataPath)) {
    try {
      const content = fs.readFileSync(localDataPath, 'utf8');
      const parsed = JSON.parse(content);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.warn('Error reading localPhotos.json:', e.message);
      return [];
    }
  }

  return [];
}

function saveLocalPhotos(photos) {
  if (IS_VERCEL) return;
  try {
    const dir = path.dirname(localDataPath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(localDataPath, JSON.stringify(photos, null, 2), 'utf8');
  } catch (e) {
    console.error('Error saving localPhotos.json:', e.message);
  }
}

// ─── getCategoryCounts ────────────────────────────────────────────────────────

async function getCategoryCounts() {
  if (getIsConnected()) {
    try {
      const counts = await Photo.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } }
      ]);
      const result = {};
      counts.forEach(item => { result[item._id] = item.count; });
      return result;
    } catch (err) {
      if (IS_VERCEL) throw err;
      console.warn('Error getting category counts from MongoDB:', err.message);
    }
  }

  if (IS_VERCEL) throw new Error('Database not connected.');

  const photos = getLocalPhotos();
  const result = {};
  photos.forEach(p => { result[p.category] = (result[p.category] || 0) + 1; });
  return result;
}

// ─── getCategoryCoverImages ───────────────────────────────────────────────────
/**
 * Returns the newest photo URL (by createdAt descending) for each category.
 */
async function getCategoryCoverImages() {
  if (getIsConnected()) {
    try {
      const latestByCat = await Photo.aggregate([
        { $sort: { createdAt: -1, _id: -1 } },
        { $group: { _id: '$category', imageUrl: { $first: '$imageUrl' } } }
      ]);
      const covers = {};
      latestByCat.forEach(item => {
        if (item._id && item.imageUrl) {
          covers[item._id] = item.imageUrl;
        }
      });
      return covers;
    } catch (err) {
      if (IS_VERCEL) throw err;
      console.warn('Error getting category covers from MongoDB:', err.message);
    }
  }

  if (IS_VERCEL) throw new Error('Database not connected.');

  const photos = [...getLocalPhotos()].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );
  const covers = {};
  photos.forEach(p => {
    if (p.category && p.imageUrl && !covers[p.category]) {
      covers[p.category] = p.imageUrl;
    }
  });
  return covers;
}

// ─── getPhotosByCategory ──────────────────────────────────────────────────────

async function getPhotosByCategory(category, options = {}) {
  const page   = parseInt(options.page,  10) || 1;
  const limit  = parseInt(options.limit, 10) || 20;
  const search = (options.search || '').trim().toLowerCase();
  const sort   = options.sort || 'newest';
  const skip   = (page - 1) * limit;

  if (getIsConnected()) {
    try {
      const query = { category };
      if (search) {
        query.$or = [
          { title:       { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { tags:        { $in: [new RegExp(search, 'i')] } }
        ];
      }

      let sortOption = { createdAt: -1, _id: -1 };
      if (sort === 'oldest') sortOption = { createdAt: 1, _id: 1 };
      if (sort === 'title')  sortOption = { title: 1 };

      const totalPhotos = await Photo.countDocuments(query);
      const totalPages  = Math.ceil(totalPhotos / limit);
      const photos      = await Photo.find(query).sort(sortOption).skip(skip).limit(limit).lean();

      return {
        photos: photos.map(p => ({ ...p, id: p._id.toString() })),
        totalPhotos,
        totalPages,
        currentPage: page,
        hasMore: page < totalPages
      };
    } catch (err) {
      if (IS_VERCEL) throw err;
      console.warn('Error querying MongoDB, falling back to local photos:', err.message);
    }
  }

  if (IS_VERCEL) throw new Error('Database not connected.');

  // Local JSON fallback (dev only)
  let photos = getLocalPhotos().filter(p => p.category === category);
  if (search) {
    photos = photos.filter(p =>
      (p.title       || '').toLowerCase().includes(search) ||
      (p.description || '').toLowerCase().includes(search) ||
      (p.tags || []).some(t => t.toLowerCase().includes(search))
    );
  }
  if (sort === 'oldest') photos.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  else if (sort === 'title') photos.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
  else photos.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const totalPhotos = photos.length;
  const totalPages  = Math.ceil(totalPhotos / limit);
  return {
    photos: photos.slice(skip, skip + limit),
    totalPhotos,
    totalPages,
    currentPage: page,
    hasMore: page < totalPages
  };
}

// ─── getAllPhotos (admin) ─────────────────────────────────────────────────────

async function getAllPhotos(options = {}) {
  const page     = parseInt(options.page,  10) || 1;
  const limit    = parseInt(options.limit, 10) || 50;
  const category = (options.category || '').trim();
  const search   = (options.search   || '').trim().toLowerCase();
  const skip     = (page - 1) * limit;

  if (getIsConnected()) {
    try {
      const query = {};
      if (category && category !== 'all') query.category = category;
      if (search) {
        query.$or = [
          { title:       { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { tags:        { $in: [new RegExp(search, 'i')] } }
        ];
      }

      const totalPhotos = await Photo.countDocuments(query);
      const totalPages  = Math.ceil(totalPhotos / limit);
      const photos      = await Photo.find(query).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).lean();

      return {
        photos: photos.map(p => ({ ...p, id: p._id.toString() })),
        totalPhotos,
        totalPages,
        currentPage: page
      };
    } catch (err) {
      if (IS_VERCEL) throw err;
      console.warn('Error querying MongoDB for admin photos:', err.message);
    }
  }

  if (IS_VERCEL) throw new Error('Database not connected.');

  // Local JSON fallback (dev only)
  let photos = getLocalPhotos();
  if (category && category !== 'all') photos = photos.filter(p => p.category === category);
  if (search) {
    photos = photos.filter(p =>
      (p.title       || '').toLowerCase().includes(search) ||
      (p.description || '').toLowerCase().includes(search)
    );
  }
  photos.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const totalPhotos = photos.length;
  const totalPages  = Math.ceil(totalPhotos / limit);
  return {
    photos: photos.slice(skip, skip + limit),
    totalPhotos,
    totalPages,
    currentPage: page
  };
}

// ─── addPhotos ────────────────────────────────────────────────────────────────

async function addPhotos(photosData) {
  if (!photosData || photosData.length === 0) return [];

  if (getIsConnected()) {
    try {
      const inserted = await Photo.insertMany(photosData);
      return inserted.map(p => ({ ...p.toObject(), id: p._id.toString() }));
    } catch (err) {
      if (IS_VERCEL) throw err;
      console.warn('Error saving photos to MongoDB:', err.message);
    }
  }

  if (IS_VERCEL) throw new Error('Database not connected.');

  // Local JSON fallback (dev only)
  const photos  = getLocalPhotos();
  const created = photosData.map(p => {
    const id = 'local_' + Date.now() + '_' + Math.round(Math.random() * 1000);
    return {
      _id:                id,
      id,
      title:              p.title              || 'Floral Masterpiece',
      category:           p.category,
      imageUrl:           p.imageUrl,
      cloudinaryPublicId: p.cloudinaryPublicId || null,
      description:        p.description        || '',
      tags:               p.tags               || [],
      createdAt:          p.createdAt          || new Date()
    };
  });

  photos.unshift(...created);
  saveLocalPhotos(photos);
  return created;
}

// ─── deletePhoto ──────────────────────────────────────────────────────────────

async function deletePhoto(photoId) {
  if (getIsConnected()) {
    try {
      const photoToDelete = await Photo.findById(photoId);
      if (photoToDelete) {
        await deleteImage(photoToDelete.cloudinaryPublicId, photoToDelete.imageUrl);
        await Photo.findByIdAndDelete(photoId);
        return true;
      }
    } catch (err) {
      if (IS_VERCEL) throw err;
      console.warn('Error deleting photo from MongoDB:', err.message);
    }
  }

  if (IS_VERCEL) throw new Error('Database not connected.');

  // Local JSON fallback (dev only)
  const photos = getLocalPhotos();
  const index  = photos.findIndex(p => p.id === photoId || p._id === photoId);
  if (index !== -1) {
    const [photoToDelete] = photos.splice(index, 1);
    await deleteImage(photoToDelete.cloudinaryPublicId, photoToDelete.imageUrl);
    saveLocalPhotos(photos);
    return true;
  }

  return false;
}

module.exports = {
  getCategoryCounts,
  getCategoryCoverImages,
  getPhotosByCategory,
  getAllPhotos,
  addPhotos,
  deletePhoto,
  getLocalPhotos
};
