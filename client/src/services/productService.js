/**
 * Product Service
 * API calls for product operations with demo data fallback
 */

import api from './api';

// Demo products data when MongoDB is unavailable
const DEMO_PRODUCTS = [
    {
        _id: 'prod001',
        name: 'Fresh Red Onions',
        description: 'Premium quality red onions from Maharashtra farms. Perfect for daily cooking needs.',
        price: 40,
        bulkPrice: 35,
        unit: 'kg',
        category: 'onion',
        stock: 500,
        image: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=400',
        farmer: { name: 'Rajesh Kumar', farmDetails: { farmName: 'Green Valley Farms' } },
        isOrganic: true,
        rating: 4.5,
        reviews: 128
    },
    {
        _id: 'prod002',
        name: 'White Onions',
        description: 'Fresh white onions, mild flavor ideal for salads and raw preparations.',
        price: 45,
        bulkPrice: 38,
        unit: 'kg',
        category: 'onion',
        stock: 350,
        image: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400',
        farmer: { name: 'Sunita Patil', farmDetails: { farmName: 'Patil Organic Farm' } },
        isOrganic: true,
        rating: 4.3,
        reviews: 89
    },
    {
        _id: 'prod003',
        name: 'Fresh Tomatoes',
        description: 'Ripe red tomatoes, juicy and perfect for curries, salads, and sauces.',
        price: 35,
        bulkPrice: 30,
        unit: 'kg',
        category: 'vegetable',
        stock: 400,
        image: 'https://images.unsplash.com/photo-1546470427-227c7369e37c?w=400',
        farmer: { name: 'Mohan Sharma', farmDetails: { farmName: 'Sharma Agro' } },
        isOrganic: true,
        rating: 4.7,
        reviews: 156
    },
    {
        _id: 'prod004',
        name: 'Green Capsicum',
        description: 'Crispy green bell peppers, great for stir-fry and stuffed dishes.',
        price: 60,
        bulkPrice: 52,
        unit: 'kg',
        category: 'vegetable',
        stock: 200,
        image: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=400',
        farmer: { name: 'Lakshmi Devi', farmDetails: { farmName: 'Devi Fresh Produce' } },
        isOrganic: true,
        rating: 4.4,
        reviews: 72
    },
    {
        _id: 'prod005',
        name: 'Fresh Carrots',
        description: 'Sweet and crunchy carrots, rich in beta-carotene and vitamins.',
        price: 45,
        bulkPrice: 40,
        unit: 'kg',
        category: 'vegetable',
        stock: 300,
        image: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=400',
        farmer: { name: 'Ganesh Pawar', farmDetails: { farmName: 'Pawar Vegetable Farm' } },
        isOrganic: true,
        rating: 4.6,
        reviews: 95
    },
    {
        _id: 'prod006',
        name: 'Fresh Spinach',
        description: 'Nutrient-rich spinach leaves, perfect for healthy meals and smoothies.',
        price: 30,
        bulkPrice: 25,
        unit: 'bunch',
        category: 'vegetable',
        stock: 250,
        image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400',
        farmer: { name: 'Rajesh Kumar', farmDetails: { farmName: 'Green Valley Farms' } },
        isOrganic: true,
        rating: 4.5,
        reviews: 110
    },
    {
        _id: 'prod007',
        name: 'Fresh Apples',
        description: 'Sweet and crispy red apples from Himachal Pradesh orchards.',
        price: 180,
        bulkPrice: 160,
        unit: 'kg',
        category: 'fruit',
        stock: 200,
        image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400',
        farmer: { name: 'Sunita Patil', farmDetails: { farmName: 'Patil Organic Farm' } },
        isOrganic: true,
        rating: 4.8,
        reviews: 203
    },
    {
        _id: 'prod008',
        name: 'Ripe Bananas',
        description: 'Fresh yellow bananas, naturally ripened and rich in potassium.',
        price: 50,
        bulkPrice: 45,
        unit: 'dozen',
        category: 'fruit',
        stock: 400,
        image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400',
        farmer: { name: 'Mohan Sharma', farmDetails: { farmName: 'Sharma Agro' } },
        isOrganic: true,
        rating: 4.4,
        reviews: 167
    },
    {
        _id: 'prod009',
        name: 'Fresh Mangoes',
        description: 'Sweet Alphonso mangoes from Ratnagiri, the king of fruits.',
        price: 300,
        bulkPrice: 270,
        unit: 'kg',
        category: 'fruit',
        stock: 150,
        image: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=400',
        farmer: { name: 'Lakshmi Devi', farmDetails: { farmName: 'Devi Fresh Produce' } },
        isOrganic: true,
        rating: 4.9,
        reviews: 245
    },
    {
        _id: 'prod010',
        name: 'Fresh Oranges',
        description: 'Juicy Nagpur oranges, rich in Vitamin C and natural sweetness.',
        price: 80,
        bulkPrice: 70,
        unit: 'kg',
        category: 'fruit',
        stock: 300,
        image: 'https://images.unsplash.com/photo-1547514701-42782101795e?w=400',
        farmer: { name: 'Ganesh Pawar', farmDetails: { farmName: 'Pawar Vegetable Farm' } },
        isOrganic: true,
        rating: 4.6,
        reviews: 134
    },
    {
        _id: 'prod011',
        name: 'Fresh Potatoes',
        description: 'Farm-fresh potatoes, versatile for all cooking needs from fries to curries.',
        price: 30,
        bulkPrice: 25,
        unit: 'kg',
        category: 'vegetable',
        stock: 600,
        image: 'https://images.unsplash.com/photo-1518977676601-b53f82ber8d?w=400',
        farmer: { name: 'Rajesh Kumar', farmDetails: { farmName: 'Green Valley Farms' } },
        isOrganic: true,
        rating: 4.3,
        reviews: 198
    },
    {
        _id: 'prod012',
        name: 'Fresh Cauliflower',
        description: 'White and fresh cauliflower head, great for gobi dishes and soups.',
        price: 40,
        bulkPrice: 35,
        unit: 'piece',
        category: 'vegetable',
        stock: 180,
        image: 'https://images.unsplash.com/photo-1568584711075-3d021a7c3ca3?w=400',
        farmer: { name: 'Sunita Patil', farmDetails: { farmName: 'Patil Organic Farm' } },
        isOrganic: true,
        rating: 4.5,
        reviews: 87
    }
];

export const productService = {
    // Get all products with filters
    getProducts: async (params = {}) => {
        try {
            const response = await api.get('/products', { params });
            return response.data;
        } catch (error) {
            console.log('Using demo products - API unavailable');
            // Filter demo products based on params
            let filteredProducts = [...DEMO_PRODUCTS];

            if (params.category && params.category !== 'all') {
                filteredProducts = filteredProducts.filter(p => p.category === params.category);
            }
            if (params.search) {
                const searchLower = params.search.toLowerCase();
                filteredProducts = filteredProducts.filter(p =>
                    p.name.toLowerCase().includes(searchLower) ||
                    p.description.toLowerCase().includes(searchLower)
                );
            }
            if (params.minPrice) {
                filteredProducts = filteredProducts.filter(p => p.price >= Number(params.minPrice));
            }
            if (params.maxPrice) {
                filteredProducts = filteredProducts.filter(p => p.price <= Number(params.maxPrice));
            }

            // Sort
            if (params.sort === 'price_asc') {
                filteredProducts.sort((a, b) => a.price - b.price);
            } else if (params.sort === 'price_desc') {
                filteredProducts.sort((a, b) => b.price - a.price);
            } else if (params.sort === 'rating') {
                filteredProducts.sort((a, b) => b.rating - a.rating);
            }

            return {
                products: filteredProducts,
                total: filteredProducts.length,
                totalPages: 1,
                currentPage: 1
            };
        }
    },

    // Get single product
    getProduct: async (id) => {
        try {
            const response = await api.get(`/products/${id}`);
            return response.data;
        } catch (error) {
            console.log('Using demo product - API unavailable');
            const product = DEMO_PRODUCTS.find(p => p._id === id);
            if (product) {
                return { success: true, product };
            }
            throw new Error('Product not found');
        }
    },

    // Create product (admin/farmer)
    createProduct: async (formData) => {
        const response = await api.post('/products', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    },

    // Update product
    updateProduct: async (id, formData) => {
        const response = await api.put(`/products/${id}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    },

    // Delete product
    deleteProduct: async (id) => {
        const response = await api.delete(`/products/${id}`);
        return response.data;
    },

    // Update stock
    updateStock: async (id, stock) => {
        const response = await api.put(`/products/${id}/stock`, { stock });
        return response.data;
    }
};

export default productService;
