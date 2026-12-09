/**
 * Cloudinary Configuration
 * Images are uploaded directly from the browser using a signed upload signature.
 * The server never receives image file data, so Vercel's ~4.5 MB request limit
 * is not a concern.  MongoDB stores only metadata (URL, public_id, category, etc.).
 *
 * Local-disk storage is intentionally removed: Cloudinary is the only image store.
 */

const cloudinary = require('cloudinary').v2;
const crypto    = require('crypto');

// Configure Cloudinary SDK (used server-side for signature generation and deletion)
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const isCloudinaryConfigured =
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_CLOUD_NAME !== 'your_cloudinary_cloud_name' &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_KEY !== 'your_cloudinary_api_key' &&
  process.env.CLOUDINARY_API_SECRET &&
  process.env.CLOUDINARY_API_SECRET !== 'your_cloudinary_api_secret';

/**
 * Generate a signed upload payload for direct browser-to-Cloudinary uploads.
 * The browser POSTs this signature (along with the file) straight to Cloudinary's
 * upload endpoint — no file bytes ever pass through this server.
 *
 * Returns: { timestamp, signature, apiKey, cloudName, folder }
 */
function generateUploadSignature() {
  if (!isCloudinaryConfigured) {
    throw new Error('Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.');
  }

  const folder    = 'guntur-flowers-catalog';
  const timestamp = Math.round(Date.now() / 1000);

  // Build the string to sign exactly as Cloudinary specifies:
  // alphabetically sorted key=value pairs joined with &, then api_secret appended
  const toSign = `folder=${folder}&timestamp=${timestamp}${process.env.CLOUDINARY_API_SECRET}`;
  const signature = crypto.createHash('sha256').update(toSign).digest('hex');

  return {
    timestamp,
    signature,
    apiKey:    process.env.CLOUDINARY_API_KEY,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    folder
  };
}

/**
 * Delete a photo from Cloudinary by its public_id.
 * imageUrl is accepted as a fallback hint but is not used for local-disk deletion
 * (local-disk storage has been removed).
 */
async function deleteImage(publicId, imageUrl) {
  if (publicId && isCloudinaryConfigured) {
    try {
      const result = await cloudinary.uploader.destroy(publicId);
      if (result && result.result !== 'ok' && result.result !== 'not found') {
        console.warn(`Cloudinary destroy returned "${result.result}" for ${publicId}`);
      }
      return true;
    } catch (err) {
      console.warn('Error deleting image from Cloudinary:', err.message);
      throw err;
    }
  }
  // No local-disk fallback — Cloudinary is the only image store.
  return true;
}

module.exports = {
  cloudinary,
  deleteImage,
  generateUploadSignature,
  isCloudinaryConfigured
};
