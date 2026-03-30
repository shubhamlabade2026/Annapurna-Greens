/**
 * Seed Products Script
 * Run with: node seedProducts.js
 */

require('dotenv').config();
const { pool } = require('./config/db');

const products = [
    // Onions
    { name: 'Red Onion', description: 'Fresh organic red onions from local farms. Perfect for salads and cooking.', category: 'onion', price: 35.00, unit: 'kg', stock: 100, image: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=400' },
    { name: 'White Onion', description: 'Premium white onions with mild flavor. Great for soups and gravies.', category: 'onion', price: 40.00, unit: 'kg', stock: 80, image: 'https://images.unsplash.com/photo-1587049633312-d628ae50a8ae?w=400' },
    { name: 'Shallots', description: 'Small, delicate shallots with sweet flavor. Chef favorite.', category: 'onion', price: 60.00, unit: 'kg', stock: 50, image: 'https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?w=400' },

    // Vegetables
    { name: 'Fresh Tomatoes', description: 'Vine-ripened organic tomatoes. Juicy and flavorful.', category: 'vegetable', price: 45.00, unit: 'kg', stock: 120, image: 'https://images.unsplash.com/photo-1546470427-227c7a9a08d8?w=400' },
    { name: 'Green Capsicum', description: 'Crisp bell peppers perfect for stir-fry and salads.', category: 'vegetable', price: 80.00, unit: 'kg', stock: 60, image: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=400' },
    { name: 'Spinach', description: 'Fresh leafy spinach. Rich in iron and vitamins.', category: 'vegetable', price: 30.00, unit: 'bunch', stock: 100, image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400' },
    { name: 'Carrots', description: 'Sweet organic carrots. Great for juice and cooking.', category: 'vegetable', price: 50.00, unit: 'kg', stock: 90, image: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=400' },
    { name: 'Potatoes', description: 'Farm fresh potatoes. Versatile and nutritious.', category: 'vegetable', price: 35.00, unit: 'kg', stock: 150, image: 'https://images.unsplash.com/photo-1518977676601-b53f82ber?w=400' },
    { name: 'Cauliflower', description: 'Fresh white cauliflower heads. Perfect for curries.', category: 'vegetable', price: 40.00, unit: 'piece', stock: 70, image: 'https://images.unsplash.com/photo-1568584711075-3d021a7c3ca3?w=400' },

    // Fruits
    { name: 'Organic Bananas', description: 'Sweet ripe bananas from organic farms.', category: 'fruit', price: 50.00, unit: 'dozen', stock: 80, image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400' },
    { name: 'Fresh Apples', description: 'Crisp red apples. Fresh from the orchard.', category: 'fruit', price: 120.00, unit: 'kg', stock: 100, image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400' },
    { name: 'Mangoes', description: 'Alphonso mangoes. Sweet and aromatic.', category: 'fruit', price: 200.00, unit: 'kg', stock: 40, image: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=400' },
    { name: 'Oranges', description: 'Juicy Nagpur oranges. Rich in Vitamin C.', category: 'fruit', price: 80.00, unit: 'kg', stock: 90, image: 'https://images.unsplash.com/photo-1547514701-42782101795e?w=400' },
    { name: 'Grapes', description: 'Fresh seedless grapes. Sweet and juicy.', category: 'fruit', price: 90.00, unit: 'kg', stock: 60, image: 'https://images.unsplash.com/photo-1537640538966-79f369143f8f?w=400' }
];

async function seedProducts() {
    try {
        console.log('🌱 Seeding products...\n');

        for (const product of products) {
            await pool.execute(
                `INSERT INTO products (name, description, category, price, unit, stock, image, is_organic, is_available) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, TRUE, TRUE)
                 ON DUPLICATE KEY UPDATE stock = stock`,
                [product.name, product.description, product.category, product.price, product.unit, product.stock, product.image]
            );
            console.log(`✅ Added: ${product.name}`);
        }

        // Also add demo customer
        const bcrypt = require('bcryptjs');
        const hashedPassword = await bcrypt.hash('demo123', 12);

        await pool.execute(
            `INSERT INTO users (name, email, password, role, phone, city, state, is_approved) 
             VALUES (?, ?, ?, 'customer', ?, ?, ?, TRUE)
             ON DUPLICATE KEY UPDATE name = name`,
            ['Demo Customer', 'demo@example.com', hashedPassword, '9876543210', 'Mumbai', 'Maharashtra']
        );
        console.log('\n✅ Added demo customer: demo@example.com / demo123');

        const [count] = await pool.execute('SELECT COUNT(*) as total FROM products');
        console.log(`\n🎉 Total products in database: ${count[0].total}`);

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding products:', error.message);
        process.exit(1);
    }
}

seedProducts();
