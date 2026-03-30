/**
 * Product Controller
 * Handles product CRUD operations
 */

const Product = require('../models/Product');

/**
 * @desc    Get all products with filtering
 * @route   GET /api/products
 * @access  Public
 */
const getProducts = async (req, res) => {
    try {
        const { category, minPrice, maxPrice, search, sort, page = 1, limit = 12 } = req.query;

        const result = await Product.findAll({
            category,
            minPrice,
            maxPrice,
            search,
            sort,
            page: Number(page),
            limit: Number(limit),
            isAvailable: true
        });

        res.json({
            success: true,
            count: result.products.length,
            total: result.total,
            totalPages: Math.ceil(result.total / limit),
            currentPage: Number(page),
            products: result.products
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch products',
            error: error.message
        });
    }
};

/**
 * @desc    Get single product by ID
 * @route   GET /api/products/:id
 * @access  Public
 */
const getProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        res.json({
            success: true,
            product
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch product',
            error: error.message
        });
    }
};

/**
 * @desc    Create a new product
 * @route   POST /api/products
 * @access  Private (Admin, Farmer)
 */
const createProduct = async (req, res) => {
    try {
        const productData = { ...req.body };

        // If farmer is creating, associate with their account
        if (req.user.role === 'farmer') {
            productData.farmer = req.user.id;
        }

        // Handle image upload
        if (req.file) {
            productData.image = req.file.filename;
        }

        const product = await Product.create(productData);

        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            product
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to create product',
            error: error.message
        });
    }
};

/**
 * @desc    Update a product
 * @route   PUT /api/products/:id
 * @access  Private (Admin, Product's Farmer)
 */
const updateProduct = async (req, res) => {
    try {
        let product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        // Check ownership for farmers
        if (req.user.role === 'farmer' &&
            product.farmer &&
            product.farmer.id !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this product'
            });
        }

        const updateData = { ...req.body };

        // Handle image upload
        if (req.file) {
            updateData.image = req.file.filename;
        }

        product = await Product.update(req.params.id, updateData);

        res.json({
            success: true,
            message: 'Product updated successfully',
            product
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to update product',
            error: error.message
        });
    }
};

/**
 * @desc    Delete a product
 * @route   DELETE /api/products/:id
 * @access  Private (Admin, Product's Farmer)
 */
const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        // Check ownership for farmers
        if (req.user.role === 'farmer' &&
            product.farmer &&
            product.farmer.id !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this product'
            });
        }

        await Product.delete(req.params.id);

        res.json({
            success: true,
            message: 'Product deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to delete product',
            error: error.message
        });
    }
};

/**
 * @desc    Get products by farmer
 * @route   GET /api/products/farmer/:farmerId
 * @access  Public
 */
const getProductsByFarmer = async (req, res) => {
    try {
        const products = await Product.findByFarmer(req.params.farmerId);

        res.json({
            success: true,
            count: products.length,
            products
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch farmer products',
            error: error.message
        });
    }
};

/**
 * @desc    Update product stock
 * @route   PUT /api/products/:id/stock
 * @access  Private (Admin, Farmer)
 */
const updateStock = async (req, res) => {
    try {
        const { stock } = req.body;

        const product = await Product.updateStock(req.params.id, stock);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        res.json({
            success: true,
            message: 'Stock updated successfully',
            product
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to update stock',
            error: error.message
        });
    }
};

module.exports = {
    getProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct,
    getProductsByFarmer,
    updateStock
};
