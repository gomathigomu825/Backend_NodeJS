// backend/models/Product.js
const mongoose = require('mongoose');

const attributeSchema = new mongoose.Schema({}, { strict: false }); // flexible attributes

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, index: true },
  slug: { type: String, required: true, unique: true },
  description: { type: String, default: '' },
  price: { type: Number, required: true, min: 0 },
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
  images: [{ type: String }], // store URLs
  stock: { type: Number, default: 0, min: 0 },
  attributes: attributeSchema,
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

// text index for search
productSchema.index({ name: 'text', description: 'text' });

module.exports = mongoose.model('Product', productSchema);
