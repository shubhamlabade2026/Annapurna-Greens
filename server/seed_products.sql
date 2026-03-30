-- Sample Products for Annapurna Greens
-- Run this in MySQL Workbench after schema.sql

USE annapurna_greens;

-- Insert sample products
INSERT INTO products (name, description, category, price, unit, stock, image, is_organic, is_available) VALUES
-- Onions
('Red Onion', 'Fresh organic red onions from local farms. Perfect for salads and cooking.', 'onion', 35.00, 'kg', 100, 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=400', TRUE, TRUE),
('White Onion', 'Premium white onions with mild flavor. Great for soups and gravies.', 'onion', 40.00, 'kg', 80, 'https://images.unsplash.com/photo-1587049633312-d628ae50a8ae?w=400', TRUE, TRUE),
('Shallots', 'Small, delicate shallots with sweet flavor. Chef favorite.', 'onion', 60.00, 'kg', 50, 'https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?w=400', TRUE, TRUE),

-- Vegetables
('Fresh Tomatoes', 'Vine-ripened organic tomatoes. Juicy and flavorful.', 'vegetable', 45.00, 'kg', 120, 'https://images.unsplash.com/photo-1546470427-227c7a9a08d8?w=400', TRUE, TRUE),
('Green Capsicum', 'Crisp bell peppers perfect for stir-fry and salads.', 'vegetable', 80.00, 'kg', 60, 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=400', TRUE, TRUE),
('Spinach', 'Fresh leafy spinach. Rich in iron and vitamins.', 'vegetable', 30.00, 'bunch', 100, 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400', TRUE, TRUE),
('Carrots', 'Sweet organic carrots. Great for juice and cooking.', 'vegetable', 50.00, 'kg', 90, 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=400', TRUE, TRUE),
('Potatoes', 'Farm fresh potatoes. Versatile and nutritious.', 'vegetable', 35.00, 'kg', 150, 'https://images.unsplash.com/photo-1518977676601-b53f82ber?w=400', TRUE, TRUE),
('Cauliflower', 'Fresh white cauliflower heads. Perfect for curries.', 'vegetable', 40.00, 'piece', 70, 'https://images.unsplash.com/photo-1568584711075-3d021a7c3ca3?w=400', TRUE, TRUE),

-- Fruits
('Organic Bananas', 'Sweet ripe bananas from organic farms.', 'fruit', 50.00, 'dozen', 80, 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400', TRUE, TRUE),
('Fresh Apples', 'Crisp red apples. Fresh from the orchard.', 'fruit', 120.00, 'kg', 100, 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400', TRUE, TRUE),
('Mangoes', 'Alphonso mangoes. Sweet and aromatic.', 'fruit', 200.00, 'kg', 40, 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=400', TRUE, TRUE),
('Oranges', 'Juicy Nagpur oranges. Rich in Vitamin C.', 'fruit', 80.00, 'kg', 90, 'https://images.unsplash.com/photo-1547514701-42782101795e?w=400', TRUE, TRUE),
('Grapes', 'Fresh seedless grapes. Sweet and juicy.', 'fruit', 90.00, 'kg', 60, 'https://images.unsplash.com/photo-1537640538966-79f369143f8f?w=400', TRUE, TRUE);

-- Create a demo customer user (password: demo123)
INSERT INTO users (name, email, password, role, phone, city, state, is_approved) 
VALUES ('Demo Customer', 'demo@example.com', '$2a$12$LQv3c1yqBwlVH96nNN50AOqtCDOdmT8.3bvjqU8J5NqEbMxFlqXnC', 'customer', '9876543210', 'Mumbai', 'Maharashtra', TRUE)
ON DUPLICATE KEY UPDATE name = name;

SELECT CONCAT('Added ', COUNT(*), ' products to database!') as result FROM products;
