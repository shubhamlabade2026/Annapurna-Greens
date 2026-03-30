/**
 * Main App Component
 * React Router configuration with all routes
 */

import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Public Pages
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import FarmerNetwork from './pages/FarmerNetwork';
import About from './pages/About';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import DealerOrder from './pages/DealerOrder';
import Orders from './pages/Orders';
import BulkOrders from './pages/BulkOrders';

// Admin Pages
import AdminLayout from './pages/admin/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import ManageUsers from './pages/admin/ManageUsers';
import ApproveFarmers from './pages/admin/ApproveFarmers';
import ManageProducts from './pages/admin/ManageProducts';
import ManageOrders from './pages/admin/ManageOrders';
import StockManagement from './pages/admin/StockManagement';

function App() {
    return (
        <Routes>
            {/* Admin Routes - No Navbar/Footer */}
            <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<Dashboard />} />
                <Route path="users" element={<ManageUsers />} />
                <Route path="farmers" element={<ApproveFarmers />} />
                <Route path="products" element={<ManageProducts />} />
                <Route path="orders" element={<ManageOrders />} />
                <Route path="stock" element={<StockManagement />} />
            </Route>

            {/* Public Routes - With Navbar/Footer */}
            <Route
                path="*"
                element={
                    <div className="flex flex-col min-h-screen">
                        <Navbar />
                        <main className="flex-1">
                            <Routes>
                                <Route path="/" element={<Home />} />
                                <Route path="/products" element={<Products />} />
                                <Route path="/products/:id" element={<ProductDetail />} />
                                <Route path="/farmers" element={<FarmerNetwork />} />
                                <Route path="/about" element={<About />} />
                                <Route path="/contact" element={<Contact />} />
                                <Route path="/login" element={<Login />} />
                                <Route path="/register" element={<Register />} />
                                <Route path="/cart" element={<Cart />} />
                                <Route path="/checkout" element={<Checkout />} />
                                <Route path="/dealer-order" element={<DealerOrder />} />
                                <Route path="/orders" element={<Orders />} />
                                <Route path="/bulk-orders" element={<BulkOrders />} />
                            </Routes>
                        </main>
                        <Footer />
                    </div>
                }
            />
        </Routes>
    );
}

export default App;
