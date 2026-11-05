/**
 * Catalog Routes
 * Handles Home page with 6 category cards, Category gallery pages,
 * and AJAX API for seamless 'Load More' and live search.
 */

const express = require('express');
const router = express.Router();
const categories = require('../config/categories');
const photoService = require('../services/photoService');
const { getThumbnailUrl, getFullsizeUrl, getPlaceholderUrl } = require('../utils/imageHelper');
const { requireCatalogAuth } = require('../middleware/auth');

// Apply catalog auth guard (checks REQUIRE_PASSCODE in .env)
router.use(requireCatalogAuth);

/**
 * GET /
 * Home Page: Displays 6 category cards with photo counts and animations
 */
router.get('/', async (req, res) => {
  try {
    const counts = await photoService.getCategoryCounts();

    // Attach dynamic photo counts and preview images to categories
    const enrichedCategories = categories.map(cat => ({
      ...cat,
      photoCount: counts[cat.slug] || 0
    }));

    res.render('home', {
      title: 'Home | Guntur Flowers and Events',
      categories: enrichedCategories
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
  const limit = 18; // 18 photos per page for fast initial mobile load

  try {
    const data = await photoService.getPhotosByCategory(slug, {
      page,
      limit,
      search,
      sort
    });

    // Decorate photos with optimized Cloudinary URLs
    const optimizedPhotos = data.photos.map(photo => ({
      ...photo,
      thumbnailUrl: getThumbnailUrl(photo.imageUrl),
      fullsizeUrl: getFullsizeUrl(photo.imageUrl),
      placeholderUrl: getPlaceholderUrl(photo.imageUrl)
    }));

    res.render('category', {
      title: `${currentCategory.name} | Guntur Flowers & Events`,
      category: currentCategory,
      categories, // for quick category switcher tabs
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
 * JSON API for AJAX 'Load More' and smooth client-side filtering without page refresh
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
