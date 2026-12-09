/**
 * Catalog Routes
 * Handles Home page with 6 category cards (dynamic latest cover images),
 * Category gallery pages, and AJAX API for 'Load More' and filtering.
 */

const express = require('express');
const router = express.Router();
const categories = require('../config/categories');
const photoService = require('../services/photoService');
const { PLACEHOLDER_URL, getThumbnailUrl, getFullsizeUrl, getPlaceholderUrl } = require('../utils/imageHelper');
const { requireCatalogAuth } = require('../middleware/auth');

// Apply catalog auth guard
router.use(requireCatalogAuth);

/**
 * GET /
 * Home Page: Displays 6 category cards with live photo counts and newest uploaded cover image
 */
router.get('/', async (req, res) => {
  try {
    // Prevent stale CDN/browser caching so newly uploaded covers appear immediately
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');

    const [counts, covers] = await Promise.all([
      photoService.getCategoryCounts(),
      photoService.getCategoryCoverImages()
    ]);

    // Attach dynamic photo counts and latest cover image (or neutral placeholder)
    const enrichedCategories = categories.map(cat => {
      const latestUrl = covers[cat.slug];
      return {
        ...cat,
        photoCount: counts[cat.slug] || 0,
        coverImage: latestUrl ? getThumbnailUrl(latestUrl) : PLACEHOLDER_URL
      };
    });

    // Pick hero image from wedding-garlands cover or first available category cover, else neutral placeholder
    const firstCoverRaw =
      covers['wedding-garlands'] ||
      Object.values(covers)[0] ||
      null;
    const heroImage = firstCoverRaw ? getFullsizeUrl(firstCoverRaw) : PLACEHOLDER_URL;

    res.render('home', {
      title: 'Home | Guntur Flowers and Events',
      categories: enrichedCategories,
      heroImage
    });
  } catch (err) {
    console.error('Error loading home page:', err);
    res.status(500).render('error', {
      title: 'Error',
      message: 'Failed to load catalog. Please try again later.'
    });
  }
});

/**
 * GET /category/:slug
 * Category Page: Responsive photo grid, search/filter, lazy loading, and Load More
 */
router.get('/category/:slug', async (req, res) => {
  const { slug } = req.params;
  const currentCategory = categories.find(c => c.slug === slug);

  if (!currentCategory) {
    return res.status(404).render('error', {
      title: 'Category Not Found',
      message: `The category "${slug}" does not exist in our catalog.`
    });
  }

  const search = req.query.q || '';
  const sort = req.query.sort || 'newest';
  const page = parseInt(req.query.page, 10) || 1;
  const limit = 18;

  try {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');

    const data = await photoService.getPhotosByCategory(slug, {
      page,
      limit,
      search,
      sort
    });

    const optimizedPhotos = data.photos.map(photo => ({
      ...photo,
      thumbnailUrl: getThumbnailUrl(photo.imageUrl),
      fullsizeUrl: getFullsizeUrl(photo.imageUrl),
      placeholderUrl: getPlaceholderUrl(photo.imageUrl)
    }));

    res.render('category', {
      title: `${currentCategory.name} | Guntur Flowers & Events`,
      category: currentCategory,
      categories,
      photos: optimizedPhotos,
      totalPhotos: data.totalPhotos,
      totalPages: data.totalPages,
      currentPage: data.currentPage,
      hasMore: data.hasMore,
      search,
      sort
    });
  } catch (err) {
    console.error(`Error loading category ${slug}:`, err);
    res.status(500).render('error', {
      title: 'Error',
      message: 'Failed to load photos. Please try again.'
    });
  }
});

/**
 * GET /api/category/:slug/photos
 * JSON API for AJAX 'Load More'
 */
router.get('/api/category/:slug/photos', async (req, res) => {
  const { slug } = req.params;
  const currentCategory = categories.find(c => c.slug === slug);

  if (!currentCategory) {
    return res.status(404).json({ success: false, message: 'Category not found' });
  }

  const search = req.query.q || '';
  const sort = req.query.sort || 'newest';
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 18;

  try {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');

    const data = await photoService.getPhotosByCategory(slug, {
      page,
      limit,
      search,
      sort
    });

    const optimizedPhotos = data.photos.map(photo => ({
      ...photo,
      thumbnailUrl: getThumbnailUrl(photo.imageUrl),
      fullsizeUrl: getFullsizeUrl(photo.imageUrl),
      placeholderUrl: getPlaceholderUrl(photo.imageUrl)
    }));

    res.json({
      success: true,
      photos: optimizedPhotos,
      totalPhotos: data.totalPhotos,
      totalPages: data.totalPages,
      currentPage: data.currentPage,
      hasMore: data.hasMore
    });
  } catch (err) {
    console.error(`Error fetching API photos for ${slug}:`, err);
    res.status(500).json({ success: false, message: 'Server error loading photos' });
  }
});

module.exports = router;
