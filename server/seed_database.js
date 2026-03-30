/**
 * Seed database with products and demo users
 */

require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function seedDatabase() {
    const pool = mysql.createPool({
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 3306,
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'root',
        database: process.env.DB_NAME || 'annapurna_greens'
    });

    try {
        console.log('🌱 Seeding database...\n');

        // Create demo users
        const hashedPassword = await bcrypt.hash('demo123', 10);

        // Demo customer 1
        await pool.execute(`
            INSERT INTO users (name, email, password, role, phone, city, state, is_approved) 
            VALUES ('Demo Customer', 'demo@example.com', ?, 'customer', '9876543210', 'Mumbai', 'Maharashtra', TRUE)
            ON DUPLICATE KEY UPDATE password = VALUES(password)
        `, [hashedPassword]);
        console.log('✅ Created user: demo@example.com / demo123');

        // Demo customer 2
        await pool.execute(`
            INSERT INTO users (name, email, password, role, phone, city, state, is_approved) 
            VALUES ('Test User', 'test@example.com', ?, 'customer', '9876543211', 'Delhi', 'Delhi', TRUE)
            ON DUPLICATE KEY UPDATE password = VALUES(password)
        `, [hashedPassword]);
        console.log('✅ Created user: test@example.com / demo123');

        // Seed products
        const products = [
            // Onions
            ['Red Onion', 'Fresh organic red onions from local farms. Perfect for salads and cooking.', 'onion', 35.00, 'kg', 100, 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=400', true, true],
            ['White Onion', 'Premium white onions with mild flavor. Great for soups and gravies.', 'onion', 40.00, 'kg', 80, 'https://images.unsplash.com/photo-1587049633312-d628ae50a8ae?w=400', true, true],
            ['Shallots', 'Small, delicate shallots with sweet flavor. Chef favorite.', 'onion', 60.00, 'kg', 50, 'https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?w=400', true, true],

            // Vegetables
            ['Fresh Tomatoes', 'Vine-ripened organic tomatoes. Juicy and flavorful.', 'vegetable', 45.00, 'kg', 120, 'https://images.unsplash.com/photo-1546470427-227c7a9a08d8?w=400', true, true],
            ['Green Capsicum', 'Crisp bell peppers perfect for stir-fry and salads.', 'vegetable', 80.00, 'kg', 60, 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=400', true, true],
            ['Spinach', 'Fresh leafy spinach. Rich in iron and vitamins.', 'vegetable', 30.00, 'bunch', 100, 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400', true, true],
            ['Carrots', 'Sweet organic carrots. Great for juice and cooking.', 'vegetable', 50.00, 'kg', 90, 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=400', true, true],
            ['Potatoes', 'Farm fresh potatoes. Versatile and nutritious.', 'vegetable', 35.00, 'kg', 150, 'https://images.unsplash.com/photo-1518977676601-b53f82ber?w=400', true, true],

            // Fruits
            ['Organic Bananas', 'Sweet ripe bananas from organic farms.', 'fruit', 50.00, 'dozen', 80, 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400', true, true],
            ['Fresh Apples', 'Crisp red apples. Fresh from the orchard.', 'fruit', 120.00, 'kg', 100, 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400', true, true],
            ['Mangoes', 'Alphonso mangoes. Sweet and aromatic.', 'fruit', 200.00, 'kg', 40, 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=400', true, true]
        ];

        // Check if products exist
        const [existingProducts] = await pool.execute('SELECT COUNT(*) as count FROM products');

        if (existingProducts[0].count === 0) {
            for (const product of products) {
                await pool.execute(`
                    INSERT INTO products (name, description, category, price, unit, stock, image, is_organic, is_available) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                `, product);
            }
            console.log(`\n✅ Added ${products.length} products to database`);
        } else {
            console.log(`\n📦 Products already exist (${existingProducts[0].count} products)`);
        }

        // Show summary
        const [users] = await pool.execute('SELECT COUNT(*) as count FROM users');
        const [prods] = await pool.execute('SELECT COUNT(*) as count FROM products');
        const [orders] = await pool.execute('SELECT COUNT(*) as count FROM orders');

        console.log('\n📊 Database Summary:');
        console.log(`   Users: ${users[0].count}`);
        console.log(`   Products: ${prods[0].count}`);
        console.log(`   Orders: ${orders[0].count}`);

        console.log('\n🎉 Database seeded successfully!');
        console.log('\n📝 Test Credentials:');
        console.log('   Email: demo@example.com');
        console.log('   Password: demo123');
        console.log('\n   Email: test@example.com');
        console.log('   Password: demo123');

        await pool.end();
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        await pool.end();
        process.exit(1);
    }
}

seedDatabase();
