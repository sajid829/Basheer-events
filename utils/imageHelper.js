/**
 * Image Helper Utility
 * Implements Cloudinary automatic image optimization (f_auto, q_auto)
 * and generates appropriate resolutions for responsive thumbnails and fullscreen viewer.
 */

/**
 * Optimizes a Cloudinary or external URL for grid thumbnail display
 * - w_600: balanced resolution for high-DPI mobile screens
 * - c_fill / c_limit: maintains clean composition
 * - q_auto: automatic perceptual quality compression
 * - f_auto: automatic WebP/AVIF delivery depending on browser support
 */
function getThumbnailUrl(url) {
  if (!url) return '/images/placeholder.jpg';

  // If it's a Cloudinary URL
  if (url.includes('cloudinary.com') && url.includes('/upload/')) {
    // Check if transformations already exist
    if (url.includes('/upload/f_auto') || url.includes('/upload/w_')) {
      return url;
    }
    return url.replace('/upload/', '/upload/f_auto,q_auto,w_600,c_fill,g_auto/');
  }

  // If it's an Unsplash seed image
  if (url.includes('images.unsplash.com')) {
    const cleanUrl = url.split('?')[0];
    return `${cleanUrl}?auto=format&fit=crop&w=600&h=600&q=75`;
  }

  return url;
}

/**
 * Optimizes a URL for the Fullscreen Viewer
 * - w_1600: crisp high definition for full-screen display
 * - q_auto: smart compression
 * - f_auto: modern format delivery
 */
function getFullsizeUrl(url) {
  if (!url) return '/images/placeholder.jpg';

  // If it's a Cloudinary URL
  if (url.includes('cloudinary.com') && url.includes('/upload/')) {
    if (url.includes('/upload/f_auto,q_auto,w_1600')) {
      return url;
    }
    return url.replace('/upload/', '/upload/f_auto,q_auto,w_1600,c_limit/');
  }

  // If it's an Unsplash seed image
  if (url.includes('images.unsplash.com')) {
    const cleanUrl = url.split('?')[0];
    return `${cleanUrl}?auto=format&fit=crop&w=1600&q=85`;
  }

  return url;
}

/**
 * Generates an ultra-light blur placeholder URL for lazy-load blur-up
 */
function getPlaceholderUrl(url) {
  if (!url) return '';

  if (url.includes('cloudinary.com') && url.includes('/upload/')) {
    return url.replace('/upload/', '/upload/f_auto,q_auto,w_50,e_blur:1000/');
  }

  if (url.includes('images.unsplash.com')) {
    const cleanUrl = url.split('?')[0];
    return `${cleanUrl}?auto=format&fit=crop&w=50&q=20`;
  }

  return url;
}

module.exports = {
  getThumbnailUrl,
  getFullsizeUrl,
  getPlaceholderUrl
};
