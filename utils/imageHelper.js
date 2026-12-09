/**
 * Image Helper Utility
 * Generates Cloudinary-optimized URLs with:
 * - f_auto: automatic WebP/AVIF delivery
 * - q_auto: automatic perceptual compression
 * - a_exif: EXIF orientation auto-rotation so vertical phone photos never appear sideways
 */

const PLACEHOLDER_URL = '/images/placeholder.svg';

/**
 * Helper to insert or update Cloudinary transformation segment right after /upload/
 */
function applyCloudinaryTransform(url, transform) {
  if (!url || !url.includes('cloudinary.com') || !url.includes('/upload/')) {
    return url;
  }

  const [prefix, rest] = url.split('/upload/');
  // If a version segment (/v123456/...) or folder path follows directly, insert transforms
  // If an existing transform segment precedes /v123/ or folder, replace only if needed
  const parts = rest.split('/');
  const firstSegment = parts[0] || '';
  const hasExistingTransform =
    firstSegment.includes(',') ||
    /^(f_|q_|w_|h_|c_|g_|a_|e_)/.test(firstSegment);

  if (hasExistingTransform) {
    parts[0] = transform;
    return `${prefix}/upload/${parts.join('/')}`;
  }

  return `${prefix}/upload/${transform}/${rest}`;
}

/**
 * Square-cropped, mobile-optimized thumbnail with EXIF orientation fix
 */
function getThumbnailUrl(url) {
  if (!url) return PLACEHOLDER_URL;

  if (url.includes('cloudinary.com') && url.includes('/upload/')) {
    return applyCloudinaryTransform(url, 'f_auto,q_auto,a_exif,w_500,h_500,c_fill,g_auto');
  }

  return url;
}

/**
 * Full-screen gallery URL preserving aspect ratio and fixing EXIF orientation
 */
function getFullsizeUrl(url) {
  if (!url) return PLACEHOLDER_URL;

  if (url.includes('cloudinary.com') && url.includes('/upload/')) {
    return applyCloudinaryTransform(url, 'f_auto,q_auto,a_exif,w_1600,c_limit');
  }

  return url;
}

/**
 * Tiny blurred placeholder URL for progressive loading
 */
function getPlaceholderUrl(url) {
  if (!url) return PLACEHOLDER_URL;

  if (url.includes('cloudinary.com') && url.includes('/upload/')) {
    return applyCloudinaryTransform(url, 'f_auto,q_auto,a_exif,w_50,e_blur:1000');
  }

  return url;
}

module.exports = {
  PLACEHOLDER_URL,
  getThumbnailUrl,
  getFullsizeUrl,
  getPlaceholderUrl
};
