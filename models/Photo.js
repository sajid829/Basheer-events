/**
 * Photo Model
 * Stores photo metadata in MongoDB Atlas.
 * Images themselves are stored on Cloudinary; MongoDB only holds references and metadata.
 */

const mongoose = require('mongoose');

const PhotoSchema = new mongoose.Schema({
  title: {
    type: String,
    trim: true,
    default: 'Handcrafted Floral Work'
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    index: true,
    enum: [
      'flowers',
      'hair-decoration',
      'wedding-garlands',
      'bouquet',
      'birthday-decorations',
      'wedding-decoration'
    ]
  },
  imageUrl: {
    type: String,
    required: [true, 'Image URL is required']
  },
  cloudinaryPublicId: {
    type: String,
    default: null
  },
  description: {
    type: String,
    trim: true,
    default: ''
  },
  tags: {
    type: [String],
    default: []
  },
  featured: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  }
});

// Index for performant category querying, sorting, and text searching
PhotoSchema.index({ category: 1, createdAt: -1 });
PhotoSchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('Photo', PhotoSchema);
