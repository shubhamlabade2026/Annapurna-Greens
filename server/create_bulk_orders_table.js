/**
 * Database script - Creates bulk_orders table
 */

require('dotenv').config();
const mysql = require('mysql2/promise');

async function createBulkOrdersTable() {
    const pool = mysql.createPool({
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 3306,
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'root',
        database: process.env.DB_NAME || 'annapurna_greens'
    });

    try {
        console.log('Creating bulk_orders tables...\n');

        // Bulk Orders table
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS bulk_orders (
                id INT PRIMARY KEY AUTO_INCREMENT,
                user_id INT NOT NULL,
                total_amount DECIMAL(10,2) NOT NULL,
                total_quantity INT NOT NULL,
                status ENUM('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
                payment_status ENUM('pending', 'paid', 'failed', 'refunded') DEFAULT 'pending',
                payment_method ENUM('cod', 'online', 'bank_transfer') DEFAULT 'bank_transfer',
                company_name VARCHAR(255),
                contact_name VARCHAR(255),
                contact_phone VARCHAR(20),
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
        console.log('✅ bulk_orders table created');

        // Bulk Order items table
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS bulk_order_items (
                id INT PRIMARY KEY AUTO_INCREMENT,
                bulk_order_id INT NOT NULL,
                product_id INT,
                name VARCHAR(255),
                quantity INT NOT NULL,
                price DECIMAL(10,2) NOT NULL,
                unit VARCHAR(20),
                FOREIGN KEY (bulk_order_id) REFERENCES bulk_orders(id) ON DELETE CASCADE,
                FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
            )
        `);
        console.log('✅ bulk_order_items table created');

        // Show all tables
        const [tables] = await pool.execute('SHOW TABLES');
        console.log('\n📊 All tables in database:');
        tables.forEach(t => console.log('   - ' + Object.values(t)[0]));

        await pool.end();
        console.log('\n✅ Bulk orders tables created successfully!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        await pool.end();
        process.exit(1);
    }
}

createBulkOrdersTable();
