/**
 * Admin Panel Routes
 * Password protected administration dashboard.
 * Implements ONLY two core features as requested:
 * 1. Upload photos (multiple at once) to a selected category.
 * 2. Delete photos.
 */

const express = require('express');
const router = express.Router();
const categories = require('../config/categories');
const photoService = require('../services/photoService');
const { upload, isCloudinaryConfigured } = require('../config/cloudinary');
const { requireAdmin } = require('../middleware/auth');
const { getThumbnailUrl } = require('../utils/imageHelper');

// Protect all admin routes with authentication check
router.use(requireAdmin);

/**
 * GET /admin
 * Render the Admin Dashboard with upload form and photo management grid
 */
router.get('/', async (req, res) => {
  // Default to the first individual category; never show combined "all" view
  const firstCategorySlug = categories.length > 0 ? categories[0].slug : 'flowers';
  const categoryFilter = req.query.category && req.query.category !== 'all'
    ? req.query.category
    : firstCategorySlug;
  const search = req.query.q || '';
  const page = parseInt(req.query.page, 10) || 1;
  const limit = 40;

  try {
    const data = await photoService.getAllPhotos({
      category: categoryFilter,
      search,
      page,
      limit
    });

    const categoryCounts = await photoService.getCategoryCounts();

    // Attach thumbnail helper
    const photosWithThumbnails = data.photos.map(p => ({
      ...p,
      thumbnailUrl: getThumbnailUrl(p.imageUrl)
    }));

    let message = null;
    if (req.query.uploaded) {
      message = {
        type: 'success',
        text: `Successfully uploaded ${req.query.uploaded} photo(s) to the catalog!`
      };
    } else if (req.query.deleted) {
      message = {
        type: 'success',
        text: 'Photo deleted successfully from the catalog and cloud storage.'
      };
    } else if (req.query.error) {
      message = {
        type: 'danger',
        text: req.query.error
      };
    }

    res.render('admin/index', {
      title: 'Admin Dashboard | Guntur Flowers & Events',
      categories,
      photos: photosWithThumbnails,
      totalPhotos: data.totalPhotos,
      totalPages: data.totalPages,
      currentPage: data.currentPage,
      categoryFilter,
      search,
      categoryCounts,
      isCloudinaryConfigured,
      message
    });
  } catch (err) {
    console.error('Error rendering admin dashboard:', err);
    res.status(500).render('error', {
      title: 'Admin Error',
      message: 'Failed to load admin dashboard. Please try again.'
    });
  }
});

/**
 * POST /admin/upload
 * Feature 1: Upload multiple photos at once to a selected category
 */
router.post('/upload', (req, res) => {
  // Handle Multer upload with friendly error catching
  upload.array('photos', 30)(req, res, async err => {
    if (err) {
      console.error('Upload error:', err);
      return res.redirect(`/admin?error=${encodeURIComponent(err.message || 'Error uploading files.')}`);
    }

    const { category, title, tags } = req.body;
    const files = req.files;

    if (!files || files.length === 0) {
      return res.redirect('/admin?error=Please%20select%20at%20least%20one%20photo%20to%20upload.');
    }

    if (!category) {
      return res.redirect('/admin?error=Please%20select%20a%20valid%20category.');
    }

    try {
      const parsedTags = tags
        ? tags.split(',').map(t => t.trim().toLowerCase()).filter(Boolean)
        : [];

      // Map uploaded files to photo documents
      const photosToInsert = files.map((file, index) => {
        let imageUrl = '';
        let cloudinaryPublicId = null;

        if (file.path && file.path.startsWith('http')) {
          // Uploaded to Cloudinary via multer-storage-cloudinary
          imageUrl = file.path;
          cloudinaryPublicId = file.filename;
        } else {
          // Uploaded to local disk storage
          imageUrl = '/uploads/' + file.filename;
          cloudinaryPublicId = null;
        }

        const photoTitle = title
          ? (files.length > 1 ? `${title} (${index + 1})` : title)
          : 'Floral Design';

        return {
          title: photoTitle,
          category,
          imageUrl,
          cloudinaryPublicId,
          tags: parsedTags,
          createdAt: new Date()
        };
      });

      await photoService.addPhotos(photosToInsert);

      res.redirect(`/admin?category=${category}&uploaded=${files.length}`);
    } catch (dbErr) {
      console.error('Error saving uploaded photos to database:', dbErr);
      res.redirect(`/admin?error=${encodeURIComponent('Photos were uploaded, but database saving failed.')}`);
    }
  });
});

/**
 * POST /admin/delete/:id
 * Feature 2: Delete photo from database and Cloudinary storage
 * Preserves the active category filter so the admin stays on the same category view.
 */
router.post('/delete/:id', async (req, res) => {
  const { id } = req.params;
  // Preserve the category the admin was viewing; fall back to first category
  const firstCategorySlug = categories.length > 0 ? categories[0].slug : 'flowers';
  const returnCategory = req.body.returnCategory || firstCategorySlug;

  try {
    const success = await photoService.deletePhoto(id);

    // If client requested via JSON / fetch
    if (req.xhr || req.headers.accept?.includes('json')) {
      return res.json({ success, message: success ? 'Photo deleted' : 'Photo not found' });
    }

    if (success) {
      return res.redirect(`/admin?category=${encodeURIComponent(returnCategory)}&deleted=true`);
    } else {
      return res.redirect(`/admin?category=${encodeURIComponent(returnCategory)}&error=Photo%20could%20not%20be%20found%20to%20delete.`);
    }
  } catch (err) {
    console.error('Error deleting photo:', err);
    if (req.xhr || req.headers.accept?.includes('json')) {
      return res.status(500).json({ success: false, message: 'Server error' });
    }
    res.redirect(`/admin?category=${encodeURIComponent(returnCategory)}&error=${encodeURIComponent('Failed to delete photo.')}`);
  }
});

/**
 * POST /admin/delete-bulk
 * Feature 3: Delete multiple photos at once (bulk deletion).
 * Accepts a JSON body { ids: [...], returnCategory: '...' }.
 * Reuses the existing deletePhoto() service which handles both
 * MongoDB removal and Cloudinary / local-disk file cleanup.
 */
router.post('/delete-bulk', async (req, res) => {
  const firstCategorySlug = categories.length > 0 ? categories[0].slug : 'flowers';

  // Accept both JSON body (fetch) and form-encoded body
  const ids = req.body.ids;
  const returnCategory = req.body.returnCategory || firstCategorySlug;

  // Validate the incoming IDs list
  if (!ids || !Array.isArray(ids) || ids.length === 0) {
    if (req.xhr || req.headers.accept?.includes('json')) {
      return res.status(400).json({ success: false, message: 'No photo IDs provided.' });
    }
    return res.redirect(
      `/admin?category=${encodeURIComponent(returnCategory)}&error=${encodeURIComponent('No photos selected for deletion.')}`
    );
  }

  // Sanitize: keep only non-empty strings to prevent accidental broad deletes
  const sanitizedIds = ids
    .filter(id => typeof id === 'string' && id.trim().length > 0)
    .map(id => id.trim());

  if (sanitizedIds.length === 0) {
    if (req.xhr || req.headers.accept?.includes('json')) {
      return res.status(400).json({ success: false, message: 'No valid photo IDs provided.' });
    }
    return res.redirect(
      `/admin?category=${encodeURIComponent(returnCategory)}&error=${encodeURIComponent('No valid photos selected.')}`
    );
  }

  try {
    // Delete each photo individually so Cloudinary cleanup runs per-photo
    const results = await Promise.allSettled(
      sanitizedIds.map(id => photoService.deletePhoto(id))
    );

    const deletedCount = results.filter(r => r.status === 'fulfilled' && r.value === true).length;
    const failedCount = sanitizedIds.length - deletedCount;

    console.log(`Bulk delete: ${deletedCount} deleted, ${failedCount} failed out of ${sanitizedIds.length} requested`);

    // JSON response for fetch-based requests
    if (req.xhr || req.headers.accept?.includes('json')) {
      return res.json({
        success: true,
        deletedCount,
        failedCount,
        message: `${deletedCount} photo(s) deleted successfully.`
      });
    }

    // Server-side form POST fallback
    const msg = failedCount > 0
      ? encodeURIComponent(`${deletedCount} deleted, ${failedCount} could not be found.`)
      : deletedCount;

    return res.redirect(
      `/admin?category=${encodeURIComponent(returnCategory)}&deleted=${msg}`
    );
  } catch (err) {
    console.error('Error during bulk delete:', err);
    if (req.xhr || req.headers.accept?.includes('json')) {
      return res.status(500).json({ success: false, message: 'Server error during bulk deletion.' });
    }
    res.redirect(
      `/admin?category=${encodeURIComponent(returnCategory)}&error=${encodeURIComponent('Bulk deletion failed. Please try again.')}`
    );
  }
});

module.exports = router;
