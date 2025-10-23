// backend/controllers/productController.js

const Product = require('../models/Product');
const Category = require('../models/Category');
const slugify = require('slugify');
const Joi = require('joi');

// ✅ Schema validation for product input
const productSchema = Joi.object({
  name: Joi.string().min(1).max(200).required(),
  description: Joi.string().allow('').optional(),
  price: Joi.number().min(0).required(),
  categoryId: Joi.string().required(),
  images: Joi.array().items(Joi.string().uri()).optional(),
  stock: Joi.number().integer().min(0).optional(),
  attributes: Joi.object().optional(),
});

// ✅ Get all products (with optional search & pagination)
exports.getAllProducts = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page || 1));
    const limit = Math.min(100, parseInt(req.query.limit || 12));
    const skip = (page - 1) * limit;
    const filter = { isActive: true };

    if (req.query.categoryId) filter.categoryId = req.query.categoryId;
    if (req.query.q) filter.$text = { $search: req.query.q };

    const [items, total] = await Promise.all([
      Product.find(filter).skip(skip).limit(limit).populate('categoryId', 'name').lean(),
      Product.countDocuments(filter)
    ]);

    res.json({ page, limit, total, items });
  } catch (err) {
    console.error('Error fetching products:', err);
    res.status(500).json({ message: 'Server error fetching products' });
  }
};

// ✅ Get single product by ID
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('categoryId', 'name');
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    console.error('Error fetching product by ID:', err);
    res.status(500).json({ message: 'Server error fetching product' });
  }
};

// ✅ Create a new product
const Product = require('../models/productModel');

exports.createProduct = async (req, res) => {
  try {
    const { name, price, category, description } = req.body;

    // Validation
    if (!name || !price || !category || !description) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const image = req.file ? `/uploads/${req.file.filename}` : null;

    const product = new Product({
      name,
      price,
      category,
      description,
      image,
    });

    await product.save();
    res.status(201).json({ message: 'Product created successfully', product });
  } catch (err) {
    console.error('Error in createProduct:', err);
    res.status(500).json({ message: 'Server Error', error: err.message });
  }
};


// ✅ Update existing product
exports.updateProduct = async (req, res) => {
  try {
    const { error, value } = productSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });

    const updated = await Product.findByIdAndUpdate(req.params.id, value, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ message: 'Product not found' });

    res.json(updated);
  } catch (err) {
    console.error('Error updating product:', err);
    res.status(500).json({ message: 'Server error updating product' });
  }
};

// ✅ Soft delete (deactivate product)
exports.deleteProduct = async (req, res) => {
  try {
    const p = await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!p) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deactivated' });
  } catch (err) {
    console.error('Error deleting product:', err);
    res.status(500).json({ message: 'Server error deleting product' });
  }
};

// ✅ Get related products by same category
exports.getRelatedProducts = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const related = await Product.find({
      categoryId: product.categoryId,
      _id: { $ne: product._id },
    }).limit(4);

    res.json(related);
  } catch (err) {
    console.error('Error fetching related products:', err);
    res.status(500).json({ message: 'Server error fetching related products' });
  }
};
