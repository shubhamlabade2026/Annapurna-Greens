/**
 * Database setup script - Creates all required tables
 */

require('dotenv').config();
const mysql = require('mysql2/promise');

async function setupTables() {
    const pool = mysql.createPool({
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 3306,
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'root',
        database: process.env.DB_NAME || 'annapurna_greens'
    });

    try {
        console.log('Creating tables...\n');

        // Products table
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS products (
                id INT PRIMARY KEY AUTO_INCREMENT,
                name VARCHAR(255) NOT NULL,
                description TEXT NOT NULL,
                category ENUM('onion', 'vegetable', 'fruit') NOT NULL,
                price DECIMAL(10,2) NOT NULL,
                unit ENUM('kg', 'gram', 'piece', 'dozen', 'bunch') DEFAULT 'kg',
                stock INT DEFAULT 0,
                image VARCHAR(255) DEFAULT 'default-product.jpg',
                farmer_id INT,
                is_organic BOOLEAN DEFAULT TRUE,
                organic_certification VARCHAR(255),
                harvest_date DATE,
                is_available BOOLEAN DEFAULT TRUE,
                bulk_price DECIMAL(10,2),
                min_bulk_quantity INT DEFAULT 10,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (farmer_id) REFERENCES users(id) ON DELETE SET NULL
            )
        `);
        console.log('✅ Products table created');

        // Orders table
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS orders (
                id INT PRIMARY KEY AUTO_INCREMENT,
                user_id INT NOT NULL,
                total_amount DECIMAL(10,2) NOT NULL,
                order_type ENUM('retail', 'bulk') DEFAULT 'retail',
                status ENUM('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
                payment_status ENUM('pending', 'paid', 'failed', 'refunded') DEFAULT 'pending',
                payment_method ENUM('cod', 'online', 'bank_transfer') DEFAULT 'cod',
                delivery_name VARCHAR(255),
                delivery_phone VARCHAR(20),
                delivery_street VARCHAR(255),
                delivery_city VARCHAR(100),
                delivery_state VARCHAR(100),
                delivery_pincode VARCHAR(10),
                notes TEXT,
                estimated_delivery DATE,
                delivered_at TIMESTAMP NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        `);
        console.log('✅ Orders table created');

        // Order items table
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS order_items (
                id INT PRIMARY KEY AUTO_INCREMENT,
                order_id INT NOT NULL,
                product_id INT,
                name VARCHAR(255),
                quantity INT NOT NULL,
                price DECIMAL(10,2) NOT NULL,
                image VARCHAR(255),
                FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
                FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
            )
        `);
        console.log('✅ Order items table created');

        // Carts table
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS carts (
                id INT PRIMARY KEY AUTO_INCREMENT,
                user_id INT NOT NULL UNIQUE,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        `);
        console.log('✅ Carts table created');

        // Cart items table
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS cart_items (
                id INT PRIMARY KEY AUTO_INCREMENT,
                cart_id INT NOT NULL,
                product_id INT NOT NULL,
                quantity INT DEFAULT 1,
                FOREIGN KEY (cart_id) REFERENCES carts(id) ON DELETE CASCADE,
                FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
                UNIQUE KEY unique_cart_product (cart_id, product_id)
            )
        `);
        console.log('✅ Cart items table created');

        // Enquiries table
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS enquiries (
                id INT PRIMARY KEY AUTO_INCREMENT,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL,
                phone VARCHAR(20),
                subject VARCHAR(255),
                message TEXT NOT NULL,
                status ENUM('new', 'read', 'replied', 'closed') DEFAULT 'new',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('✅ Enquiries table created');

        // Show all tables
        const [tables] = await pool.execute('SHOW TABLES');
        console.log('\n📊 All tables in database:');
        tables.forEach(t => console.log('   - ' + Object.values(t)[0]));

        await pool.end();
        console.log('\n✅ Database setup complete!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        await pool.end();
        process.exit(1);
    }
}

setupTables();
