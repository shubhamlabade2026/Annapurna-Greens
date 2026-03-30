/**
 * Admin Seed Script
 * Creates an admin user with predefined credentials
 * 
 * Run: node seedAdmin.js
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// User Schema (inline to avoid circular dependencies)
const userSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    role: { type: String, enum: ['admin', 'farmer', 'dealer', 'customer'], default: 'customer' },
    phone: { type: String, trim: true },
    address: {
        street: String,
        city: String,
        state: String,
        pincode: String
    },
    isApproved: { type: Boolean, default: true },
    farmDetails: {
        farmName: String,
        farmLocation: String,
        farmSize: String,
        crops: [String]
    },
    createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

// Admin credentials
const ADMIN_EMAIL = 'admin@annapurnagreens.com';
const ADMIN_PASSWORD = 'Admin@123';
const ADMIN_NAME = 'Admin';

const seedAdmin = async () => {
    try {
        // Connect to MongoDB
        const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/annapurna_greens';
        await mongoose.connect(mongoURI);
        console.log('Connected to MongoDB');

        // Check if admin already exists
        const existingAdmin = await User.findOne({ email: ADMIN_EMAIL });

        if (existingAdmin) {
            console.log('Admin user already exists!');
            console.log('Email:', ADMIN_EMAIL);
            console.log('Password:', ADMIN_PASSWORD);
        } else {
            // Hash password
            const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);

            // Create admin user
            const admin = await User.create({
                name: ADMIN_NAME,
                email: ADMIN_EMAIL,
                password: hashedPassword,
                role: 'admin',
                isApproved: true,
                phone: '9999999999',
                address: {
                    street: 'Admin Office',
                    city: 'Mumbai',
                    state: 'Maharashtra',
                    pincode: '400001'
                }
            });

            console.log('\n✅ Admin user created successfully!');
            console.log('================================');
            console.log('Email:', ADMIN_EMAIL);
            console.log('Password:', ADMIN_PASSWORD);
            console.log('================================\n');
        }

        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding admin:', error.message);
        process.exit(1);
    }
};

seedAdmin();
