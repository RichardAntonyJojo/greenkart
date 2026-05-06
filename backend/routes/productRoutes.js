/**
 * Product Routes
 * API routes for product management and carbon footprint calculations
 */

const express = require('express');
const router = express.Router();
const {
  getAllProducts,
  getProductById,
  calculateCarbonFootprint,
  getProductsByImpact,
  getCarbonStats,
  getCategories,
  getSimilarProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  refreshProducts
} = require('../controllers/productController');

/**
 * @route   GET /api/products
 * @desc    Get all products with optional filtering
 * @access  Public
 */
router.get('/', getAllProducts);

/**
 * @route   GET /api/products/impact/:level
 * @desc    Get products by carbon impact level
 * @access  Public
 */
router.get('/impact/:level', getProductsByImpact);

/**
 * @route   GET /api/products/stats/carbon
 * @desc    Get carbon footprint statistics
 * @access  Public
 */
router.get('/stats/carbon', getCarbonStats);

/**
 * @route   GET /api/products/categories
 * @desc    Get list of product categories
 * @access  Public
 */
router.get('/categories', getCategories);

/**
 * @route   GET /api/products/:id/similar
 * @desc    Get similar products
 * @access  Public
 */
router.get('/:id/similar', getSimilarProducts);

/**
 * @route   POST /api/products/:id/calculate-carbon
 * @desc    Calculate carbon footprint for product data
 * @access  Public
 */
router.post('/:id/calculate-carbon', calculateCarbonFootprint);

/**
 * @route   GET /api/products/:id
 * @desc    Get product by ID
 * @access  Public
 */
router.get('/:id', getProductById);

/**
 * @route   POST /api/products
 * @desc    Create a new product (admin only)
 * @access  Private/Admin
 */
router.post('/', createProduct);

/**
 * @route   PUT /api/products/:id
 * @desc    Update a product (admin only)
 * @access  Private/Admin
 */
router.put('/:id', updateProduct);

/**
 * @route   DELETE /api/products/:id
 * @desc    Delete a product (admin only)
 * @access  Private/Admin
 */
router.delete('/:id', deleteProduct);

/**
 * @route   POST /api/products/refresh
 * @desc    Refresh products from data sources
 * @access  Private/Admin
 */
router.post('/refresh', refreshProducts);

module.exports = router;