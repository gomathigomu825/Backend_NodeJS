const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');

// 🟢 All routes
router.get('/', categoryController.listCategories);
router.get('/:id', categoryController.getCategory);
router.post('/', categoryController.createCategory);
router.put('/:id', categoryController.updateCategory);
router.delete('/:id', categoryController.deleteCategory);

module.exports = router;
