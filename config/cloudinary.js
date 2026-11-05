/**
 * Cloudinary & Multer Upload Configuration
 * Automatically switches between Cloudinary cloud storage and local disk storage
 * depending on whether Cloudinary credentials have been filled in .env.
 */

const cloudinary = require('cloudinary').v2;
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure Cloudinary SDK
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const isCloudinaryConfigured =
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_CLOUD_NAME !== 'your_cloudinary_cloud_name' &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_KEY !== 'your_cloudinary_api_key';

let storage;

if (isCloudinaryConfigured) {
  try {
    const { CloudinaryStorage } = require('multer-storage-cloudinary');
    storage = new CloudinaryStorage({
      cloudinary: cloudinary,
      params: {
        folder: 'guntur-flowers-catalog',
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'avif'],
        transformation: [{ quality: 'auto', fetch_format: 'auto' }]
      }
    });
    console.log('☁️  Cloudinary storage initialized for uploads');
  } catch (err) {
    console.warn('⚠️  Could not initialize Cloudinary storage, falling back to local:', err.message);
  }
}

// Local disk storage fallback if Cloudinary is not configured yet
if (!storage) {
  const uploadDir = path.join(__dirname, '..', 'public', 'uploads');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
      cb(null, `flower-${uniqueSuffix}${ext}`);
    }
  });
  console.log('📁 Local disk storage initialized for uploads at /public/uploads');
}

// File filter: accept only image formats
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|webp|avif|gif/;
  const ext = path.extname(file.originalname).toLowerCase();
  const mime = file.mimetype.toLowerCase();

  if (allowedTypes.test(ext) && (mime.startsWith('image/') || allowedTypes.test(mime))) {
    cb(null, true);
  } else {
    cb(new Error('Only image files (JPG, PNG, WebP, AVIF) are allowed!'));
  }
};

// Multer upload middleware: allow up to 30 photos at once
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 20 * 1024 * 1024 // 20 MB max file size per image
  }
});

/**
 * Safely deletes a photo from Cloudinary (or local disk)
 */
async function deleteImage(publicId, imageUrl) {
  if (publicId && isCloudinaryConfigured) {
    try {
      await cloudinary.uploader.destroy(publicId);
      return true;
    } catch (err) {
      console.warn('Error deleting image from Cloudinary:', err.message);
    }
  }

  // If local file
  if (imageUrl && imageUrl.startsWith('/uploads/')) {
    try {
      const localPath = path.join(__dirname, '..', 'public', imageUrl);
      if (fs.existsSync(localPath)) {
        fs.unlinkSync(localPath);
      }
    } catch (err) {
      console.warn('Error deleting local image file:', err.message);
    }
  }

  return true;
}

module.exports = {
  cloudinary,
  upload,
  deleteImage,
  isCloudinaryConfigured
};
