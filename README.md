# Annapurna Greens - MERN Stack E-Commerce

A full-featured organic fruits & vegetables e-commerce platform built with the MERN stack.

## 🌿 Features

### Customer Features
- Browse organic fruits and vegetables
- Product filtering by category and price
- User registration with role selection (Customer/Dealer/Farmer)
- Shopping cart and checkout
- Order tracking
- Contact enquiry form

### Dealer Features
- Bulk order placement with special pricing
- Minimum order quantities for wholesale rates

### Farmer Features
- Farm registration and profile
- Product listing (after admin approval)
- Manage own products

### Admin Dashboard
- User management
- Farmer approval system
- Product management (CRUD)
- Order management with status updates
- Stock management with low-stock alerts

## 🚀 Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose
- **Authentication:** JWT
- **File Upload:** Multer

## 📁 Project Structure

```
Annapurna/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── context/        # React Context providers
│   │   └── services/       # API service functions
│   └── public/
│
└── server/                 # Express backend
    ├── config/             # Database configuration
    ├── controllers/        # Route handlers
    ├── middleware/         # Auth & upload middleware
    ├── models/             # MongoDB schemas
    └── routes/             # API routes
```

## 🛠️ Setup & Installation

### Prerequisites
- Node.js (v18+)
- MongoDB (local or Atlas)

### Backend Setup

```bash
cd server
npm install
```

Create `.env` file:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/annapurna_greens
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
```

Start server:
```bash
npm run dev
```

### Frontend Setup

```bash
cd client
npm install
npm run dev
```

## 🔐 API Endpoints

### Authentication
- POST `/api/auth/register` - Register user
- POST `/api/auth/login` - Login user
- GET `/api/auth/profile` - Get profile

### Products
- GET `/api/products` - List products (with filters)
- GET `/api/products/:id` - Get product
- POST `/api/products` - Create product (Admin/Farmer)
- PUT `/api/products/:id` - Update product
- DELETE `/api/products/:id` - Delete product

### Cart & Orders
- GET `/api/cart` - Get cart
- POST `/api/cart/add` - Add to cart
- POST `/api/orders` - Create order
- GET `/api/orders` - Get user orders

### Admin
- GET `/api/users` - List users
- PUT `/api/users/:id/approve` - Approve farmer
- GET `/api/orders/admin/all` - All orders
- PUT `/api/orders/:id/status` - Update order status

## 👤 Default Login

Create an admin user by registering normally, then update the role in MongoDB:
```javascript
db.users.updateOne({email: "admin@example.com"}, {$set: {role: "admin"}})
```

## 📄 License

MIT License
