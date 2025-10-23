// backend/utils/seed.js
require('dotenv').config();
const { connectDB } = require('../config/db');
const Category = require('../models/Category');
const Product = require('../models/Product');

async function seed() {
  await connectDB(process.env.MONGO_URI || 'mongodb://localhost:27017/productCatalog');
  await Category.deleteMany({});
  await Product.deleteMany({});

  const electronics = await Category.create({ name: 'Electronics', description: 'Gadgets and devices' });
  const clothing = await Category.create({ name: 'Clothing', description: 'Apparel' });

  await Product.create({
    name: 'Wireless Mouse',
    slug: 'wireless-mouse',
    description: 'Ergonomic wireless mouse',
    price: 799,
    categoryId: electronics._id,
    images: ['https://via.placeholder.com/300'],
    stock: 120
  });

  await Product.create({
    name: 'Graphic T-Shirt',
    slug: 'graphic-tshirt',
    description: '100% cotton t-shirt',
    price: 499,
    categoryId: clothing._id,
    images: ['https://via.placeholder.com/300'],
    stock: 200
  });

  console.log('Seed complete');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
