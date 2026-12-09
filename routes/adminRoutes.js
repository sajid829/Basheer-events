/**
 * Admin Panel Routes
 * Password protected administration dashboard.
 *
 * Upload flow (Vercel-compatible, no server-side file handling):
 *   1. Browser calls GET /admin/upload-signature  → receives a signed payload
 *   2. Browser uploads each file directly to Cloudinary (no bytes through this server)
 *   3. Browser calls POST /admin/save-photo       → saves metadata in MongoDB
 *
 * Delete flow:
 *   POST /admin/delete/:id      – single delete (Cloudinary + MongoDB)
 *   POST /admin/delete-bulk     – bulk delete   (Cloudinary + MongoDB)
 */

const express      = require('express');
const router       = express.Router();
const categories   = require('../config/categories');
const photoService = require('../services/photoService');
const { generateUploadSignature, isCloudinaryConfigured } = require('../config/cloudinary');
const { requireAdmin } = require('../middleware/auth');
const { getThumbnailUrl } = require('../utils/imageHelper');

// Protect all admin routes
router.use(requireAdmin);

// ─── GET /admin ───────────────────────────────────────────────────────────────

router.get('/', async (req, res) => {
  const firstCategorySlug = categories.length > 0 ? categories[0].slug : 'flowers';
  const categoryFilter = req.query.category && req.query.category !== 'all'
    ? req.query.category
    : firstCategorySlug;
  const search = req.query.q  || '';
  const page   = parseInt(req.query.page, 10) || 1;
  const limit  = 40;

  try {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');

    const data = await photoService.getAllPhotos({ category: categoryFilter, search, page, limit });
    const categoryCounts = await photoService.getCategoryCounts();

    const photosWithThumbnails = data.photos.map(p => ({
      ...p,
      thumbnailUrl: getThumbnailUrl(p.imageUrl)
    }));

    let message = null;
    if (req.query.uploaded) {
      message = { type: 'success', text: `Successfully uploaded ${req.query.uploaded} photo(s) to the catalog!` };
    } else if (req.query.deleted) {
      const countNum = parseInt(req.query.deleted, 10);
      const deletedText = !isNaN(countNum) && countNum > 0
        ? `Successfully deleted ${countNum} photo${countNum === 1 ? '' : 's'} from Cloudinary and MongoDB.`
        : 'Selected photo(s) deleted successfully from Cloudinary and MongoDB.';
      message = { type: 'success', text: deletedText };
    } else if (req.query.error) {
      message = { type: 'danger', text: req.query.error };
    }

    res.render('admin/index', {
      title: 'Admin Dashboard | Guntur Flowers & Events',
      categories,
      photos: photosWithThumbnails,
      totalPhotos:    data.totalPhotos,
      totalPages:     data.totalPages,
      currentPage:    data.currentPage,
      categoryFilter,
      search,
      categoryCounts,
      isCloudinaryConfigured,
      message
    });
  } catch (err) {
    console.error('Error rendering admin dashboard:', err);
    res.status(500).render('error', {
      title:   'Admin Error',
      message: 'Failed to load admin dashboard. Please try again.'
    });
  }
});

// ─── GET /admin/upload-signature ─────────────────────────────────────────────
/**
 * Returns a signed Cloudinary upload payload so the browser can upload
 * directly to Cloudinary without sending bytes through this server.
 * Protected: only authenticated admin sessions can call this.
 */
router.get('/upload-signature', (req, res) => {
  try {
    const sig = generateUploadSignature();
    res.json({ success: true, ...sig });
  } catch (err) {
    console.error('Error generating upload signature:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── POST /admin/save-photo ───────────────────────────────────────────────────
/**
 * Called by the browser after each successful direct-to-Cloudinary upload.
 * Saves photo metadata (URL, public_id, category, title, tags) in MongoDB.
 * Body: { imageUrl, cloudinaryPublicId, category, title?, tags? }
 */
router.post('/save-photo', async (req, res) => {
  const { imageUrl, cloudinaryPublicId, category, title, tags } = req.body;

  if (!imageUrl || !cloudinaryPublicId || !category) {
    return res.status(400).json({ success: false, message: 'imageUrl, cloudinaryPublicId and category are required.' });
  }

  // Validate category
  const validCategory = categories.find(c => c.slug === category);
  if (!validCategory) {
    return res.status(400).json({ success: false, message: `Invalid category: ${category}` });
  }

  try {
    const parsedTags = typeof tags === 'string'
      ? tags.split(',').map(t => t.trim().toLowerCase()).filter(Boolean)
      : (Array.isArray(tags) ? tags : []);

    const [saved] = await photoService.addPhotos([{
      title:              title || 'Floral Design',
      category,
      imageUrl,
      cloudinaryPublicId,
      tags:               parsedTags,
      createdAt:          new Date()
    }]);

    res.json({ success: true, photo: saved });
  } catch (err) {
    console.error('Error saving photo metadata:', err);
    res.status(500).json({ success: false, message: 'Failed to save photo metadata to database.' });
  }
});

// ─── POST /admin/delete/:id ───────────────────────────────────────────────────

router.post('/delete/:id', async (req, res) => {
  const { id } = req.params;
  const firstCategorySlug = categories.length > 0 ? categories[0].slug : 'flowers';
  const returnCategory = req.body.returnCategory || firstCategorySlug;

  try {
    const success = await photoService.deletePhoto(id);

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

// ─── POST /admin/delete-bulk ──────────────────────────────────────────────────

router.post('/delete-bulk', async (req, res) => {
  const firstCategorySlug = categories.length > 0 ? categories[0].slug : 'flowers';
  const ids            = req.body.ids;
  const returnCategory = req.body.returnCategory || firstCategorySlug;

  if (!ids || !Array.isArray(ids) || ids.length === 0) {
    if (req.xhr || req.headers.accept?.includes('json')) {
      return res.status(400).json({ success: false, message: 'No photo IDs provided.' });
    }
    return res.redirect(
      `/admin?category=${encodeURIComponent(returnCategory)}&error=${encodeURIComponent('No photos selected for deletion.')}`
    );
  }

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
    const results = await Promise.allSettled(
      sanitizedIds.map(id => photoService.deletePhoto(id))
    );

    const deletedCount = results.filter(r => r.status === 'fulfilled' && r.value === true).length;
    const failedCount  = sanitizedIds.length - deletedCount;

    console.log(`Bulk delete: ${deletedCount} deleted, ${failedCount} failed out of ${sanitizedIds.length} requested`);

    if (req.xhr || req.headers.accept?.includes('json')) {
      return res.json({
        success: true,
        deletedCount,
        failedCount,
        message: `${deletedCount} photo(s) deleted successfully.`
      });
    }

    const msg = failedCount > 0
      ? encodeURIComponent(`${deletedCount} deleted, ${failedCount} could not be found.`)
      : deletedCount;

    return res.redirect(`/admin?category=${encodeURIComponent(returnCategory)}&deleted=${msg}`);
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
