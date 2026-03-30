/**
 * Bulk Orders Page
 * Shows bulk order history with quantities and amounts
 * Allows users to place bulk orders separately from regular orders
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiPackage, FiTruck, FiDollarSign, FiShoppingBag, FiPlus, FiMinus, FiTrash2, FiX, FiEye, FiCheck, FiClock, FiAlertCircle, FiCheckCircle } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import productService from '../services/productService';
import bulkOrderService from '../services/bulkOrderService';
import toast from 'react-hot-toast';

const BulkOrders = () => {
    const { user, isAuthenticated } = useAuth();
    const [orders, setOrders] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showBulkForm, setShowBulkForm] = useState(false);
    const [bulkItems, setBulkItems] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [showOrderDetails, setShowOrderDetails] = useState(false);

    useEffect(() => {
        if (isAuthenticated) {
            fetchData();
        } else {
            setLoading(false);
        }
    }, [isAuthenticated]);

    const fetchData = async () => {
        try {
            const [ordersData, productsData] = await Promise.all([
                bulkOrderService.getMyBulkOrders(),
                productService.getProducts({ limit: 50 })
            ]);

            setOrders(ordersData.orders || []);
            setProducts(productsData.products || []);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    // Get stock info for an item
    const getStockInfo = (item) => {
        const product = products.find(p => p._id === item.product || p.id === item.product);
        if (!product) return { available: false, stock: 0, status: 'Unknown' };

        const isAvailable = product.stock >= item.quantity;
        return {
            available: isAvailable,
            stock: product.stock,
            status: isAvailable ? 'In Stock' : product.stock > 0 ? 'Low Stock' : 'Out of Stock'
        };
    };

    // View order details
    const handleViewDetails = (order) => {
        setSelectedOrder(order);
        setShowOrderDetails(true);
    };

    // Get status details
    const getStatusDetails = (status) => {
        switch (status) {
            case 'pending':
                return { label: 'Pending', color: 'bg-yellow-100 text-yellow-800', icon: <FiClock className="w-5 h-5" />, description: 'Order is awaiting confirmation' };
            case 'confirmed':
                return { label: 'Confirmed', color: 'bg-blue-100 text-blue-800', icon: <FiCheck className="w-5 h-5" />, description: 'Order has been confirmed and is being prepared' };
            case 'processing':
                return { label: 'Processing', color: 'bg-purple-100 text-purple-800', icon: <FiPackage className="w-5 h-5" />, description: 'Order is being packed and processed' };
            case 'shipped':
                return { label: 'Shipped', color: 'bg-indigo-100 text-indigo-800', icon: <FiTruck className="w-5 h-5" />, description: 'Order has been shipped and is on the way' };
            case 'delivered':
                return { label: 'Delivered', color: 'bg-green-100 text-green-800', icon: <FiCheckCircle className="w-5 h-5" />, description: 'Order has been delivered successfully' };
            case 'cancelled':
                return { label: 'Cancelled', color: 'bg-red-100 text-red-800', icon: <FiX className="w-5 h-5" />, description: 'Order has been cancelled' };
            default:
                return { label: status, color: 'bg-gray-100 text-gray-800', icon: <FiClock className="w-5 h-5" />, description: 'Status unknown' };
        }
    };

    const addBulkItem = (product) => {
        const existing = bulkItems.find(item => item.product._id === product._id);
        if (existing) {
            setBulkItems(bulkItems.map(item =>
                item.product._id === product._id
                    ? { ...item, quantity: item.quantity + 10 }
                    : item
            ));
        } else {
            setBulkItems([...bulkItems, { product, quantity: 10 }]);
        }
    };

    const updateBulkQuantity = (productId, delta) => {
        setBulkItems(bulkItems.map(item => {
            if (item.product._id === productId) {
                const newQty = Math.max(5, item.quantity + delta);
                return { ...item, quantity: newQty };
            }
            return item;
        }));
    };

    const removeBulkItem = (productId) => {
        setBulkItems(bulkItems.filter(item => item.product._id !== productId));
    };

    const getBulkTotal = () => {
        return bulkItems.reduce((sum, item) => {
            const price = item.product.bulkPrice || item.product.price * 0.9;
            return sum + (price * item.quantity);
        }, 0);
    };

    const getTotalQuantity = () => {
        return bulkItems.reduce((sum, item) => sum + item.quantity, 0);
    };

    const handlePlaceBulkOrder = async () => {
        if (bulkItems.length === 0) {
            toast.error('Please add items to your bulk order');
            return;
        }

        try {
            // Build order items
            const orderItems = bulkItems.map(item => ({
                product: item.product._id,
                name: item.product.name,
                price: item.product.bulkPrice || Math.round(item.product.price * 0.9),
                quantity: item.quantity,
                unit: item.product.unit || 'kg'
            }));

            // Create the bulk order
            const orderData = {
                items: orderItems,
                companyName: user?.name || 'Customer',
                contactName: user?.name || 'Customer',
                contactPhone: user?.phone || '9999999999',
                deliveryAddress: {
                    street: user?.street || 'Address',
                    city: user?.city || 'City',
                    state: user?.state || 'State',
                    pincode: user?.pincode || '000000'
                },
                paymentMethod: 'bank_transfer',
                notes: 'Bulk order'
            };

            await bulkOrderService.createBulkOrder(orderData);

            toast.success('Bulk order placed successfully!');
            setBulkItems([]);
            setShowBulkForm(false);

            // Refresh orders to show the new one
            setLoading(true);
            await fetchData();
        } catch (error) {
            toast.error('Failed to place bulk order');
            console.error(error);
        }
    };

    const handleCancelOrder = async (orderId) => {
        if (!confirm('Are you sure you want to cancel this bulk order?')) return;

        try {
            await bulkOrderService.cancelBulkOrder(orderId);
            toast.success('Bulk order cancelled');
            setShowOrderDetails(false);
            setSelectedOrder(null);
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to cancel order');
        }
    };

    // Calculate total stats
    const totalSpent = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
    const totalItems = orders.reduce((sum, order) => {
        return sum + (order.items?.reduce((itemSum, item) => itemSum + item.quantity, 0) || 0);
    }, 0);

    if (!isAuthenticated) {
        return (
            <div className="min-h-screen gradient-bg flex items-center justify-center">
                <div className="text-center bg-white rounded-3xl shadow-xl p-12">
                    <div className="text-6xl mb-4">📦</div>
                    <h2 className="text-2xl font-semibold text-gray-900 mb-2">Please Login</h2>
                    <p className="text-gray-600 mb-6">Login to view and place bulk orders.</p>
                    <Link to="/login" className="btn-primary">Login</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen gradient-bg py-8">
            <div className="container-custom">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-display font-bold text-gray-900">Bulk Orders</h1>
                        <p className="text-gray-600">Place and manage your wholesale purchases</p>
                    </div>
                    <button
                        onClick={() => setShowBulkForm(!showBulkForm)}
                        className="btn-primary flex items-center gap-2"
                    >
                        {showBulkForm ? <FiX className="w-5 h-5" /> : <FiPlus className="w-5 h-5" />}
                        {showBulkForm ? 'Close' : 'New Bulk Order'}
                    </button>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                    <div className="bg-white rounded-2xl shadow-lg p-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-emerald-500 rounded-xl flex items-center justify-center">
                                <FiDollarSign className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Total Spent</p>
                                <p className="text-2xl font-bold text-gray-900">₹{totalSpent.toLocaleString()}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-lg p-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-cyan-500 rounded-xl flex items-center justify-center">
                                <FiShoppingBag className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Items Bought</p>
                                <p className="text-2xl font-bold text-gray-900">{totalItems.toLocaleString()}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-lg p-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-gradient-to-r from-purple-400 to-pink-500 rounded-xl flex items-center justify-center">
                                <FiPackage className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Total Orders</p>
                                <p className="text-2xl font-bold text-gray-900">{orders.length}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-lg p-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-gradient-to-r from-amber-400 to-orange-500 rounded-xl flex items-center justify-center">
                                <FiTruck className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Avg. Order Value</p>
                                <p className="text-2xl font-bold text-gray-900">
                                    ₹{orders.length > 0 ? Math.round(totalSpent / orders.length).toLocaleString() : 0}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* New Bulk Order Form */}
                {showBulkForm && (
                    <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
                        <h2 className="text-xl font-semibold mb-6">Create Bulk Order</h2>

                        {/* Product Selection */}
                        <div className="mb-6">
                            <h3 className="text-sm font-medium text-gray-700 mb-3">Select Products (Min. 5 units each)</h3>
                            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                                {products.slice(0, 12).map(product => (
                                    <button
                                        key={product._id}
                                        onClick={() => addBulkItem(product)}
                                        className="p-3 border-2 border-gray-200 rounded-xl hover:border-green-400 hover:bg-green-50 transition-all text-left"
                                    >
                                        <div className="text-2xl mb-1">
                                            {product.category === 'fruit' ? '🍎' : product.category === 'onion' ? '🧅' : '🥬'}
                                        </div>
                                        <p className="text-sm font-medium truncate">{product.name}</p>
                                        <p className="text-xs text-green-600">₹{product.bulkPrice || Math.round(product.price * 0.9)}/{product.unit}</p>
                                        <p className={`text-xs mt-1 ${product.stock > 10 ? 'text-green-600' : product.stock > 0 ? 'text-amber-600' : 'text-red-600'}`}>
                                            Stock: {product.stock} {product.unit}
                                        </p>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Selected Items */}
                        {bulkItems.length > 0 && (
                            <div className="border-t pt-6">
                                <h3 className="text-sm font-medium text-gray-700 mb-3">Your Bulk Order</h3>
                                <div className="space-y-3 mb-6">
                                    {bulkItems.map(item => {
                                        const stockInfo = getStockInfo({ product: item.product._id, quantity: item.quantity });
                                        return (
                                            <div key={item.product._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                                                <div className="flex items-center gap-3">
                                                    <span className="text-2xl">
                                                        {item.product.category === 'fruit' ? '🍎' : item.product.category === 'onion' ? '🧅' : '🥬'}
                                                    </span>
                                                    <div>
                                                        <p className="font-medium">{item.product.name}</p>
                                                        <p className="text-sm text-gray-500">
                                                            ₹{item.product.bulkPrice || Math.round(item.product.price * 0.9)} × {item.quantity} {item.product.unit}
                                                        </p>
                                                        <span className={`text-xs px-2 py-0.5 rounded-full ${stockInfo.available ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                            {stockInfo.status} ({stockInfo.stock} available)
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <div className="flex items-center border rounded-lg">
                                                        <button
                                                            onClick={() => updateBulkQuantity(item.product._id, -5)}
                                                            className="p-2 hover:bg-gray-100"
                                                        >
                                                            <FiMinus className="w-4 h-4" />
                                                        </button>
                                                        <span className="px-4 font-semibold">{item.quantity}</span>
                                                        <button
                                                            onClick={() => updateBulkQuantity(item.product._id, 5)}
                                                            className="p-2 hover:bg-gray-100"
                                                        >
                                                            <FiPlus className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                    <span className="font-bold w-24 text-right">
                                                        ₹{((item.product.bulkPrice || Math.round(item.product.price * 0.9)) * item.quantity).toLocaleString()}
                                                    </span>
                                                    <button
                                                        onClick={() => removeBulkItem(item.product._id)}
                                                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                                                    >
                                                        <FiTrash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                <div className="flex justify-between items-center p-4 bg-green-50 rounded-xl">
                                    <div>
                                        <p className="text-gray-600">Total: {getTotalQuantity()} items</p>
                                        <p className="text-2xl font-bold text-green-600">₹{getBulkTotal().toLocaleString()}</p>
                                    </div>
                                    <button
                                        onClick={handlePlaceBulkOrder}
                                        className="btn-primary px-8"
                                    >
                                        Place Bulk Order
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Orders History */}
                <div className="bg-white rounded-2xl shadow-lg">
                    <div className="p-6 border-b">
                        <h2 className="text-xl font-semibold">My Bulk Order History</h2>
                    </div>

                    {loading ? (
                        <div className="p-12 text-center text-gray-500">Loading orders...</div>
                    ) : orders.length === 0 ? (
                        <div className="p-12 text-center">
                            <FiPackage className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No bulk orders yet</h3>
                            <p className="text-gray-500">Create your first bulk order to get started!</p>
                        </div>
                    ) : (
                        <div className="divide-y">
                            {orders.map(order => {
                                const statusDetails = getStatusDetails(order.status);
                                return (
                                    <div key={order._id} className="p-6">
                                        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                                            <div>
                                                <p className="text-sm text-gray-500">Order ID</p>
                                                <p className="font-mono font-semibold">{order._id}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-500">Date</p>
                                                <p className="font-medium">{new Date(order.createdAt).toLocaleDateString()}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-500">Items</p>
                                                <p className="font-medium">
                                                    {order.totalQuantity || order.items?.reduce((sum, item) => sum + item.quantity, 0) || 0} units
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-500">Total</p>
                                                <p className="font-bold text-green-600 text-xl">₹{order.totalAmount?.toLocaleString()}</p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                {statusDetails.icon}
                                                <span className={`px-4 py-2 rounded-full text-sm font-medium ${statusDetails.color}`}>
                                                    {statusDetails.label}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Order Items Preview */}
                                        <div className="flex flex-wrap gap-2 mb-4">
                                            {order.items?.slice(0, 3).map((item, idx) => (
                                                <span key={idx} className="px-3 py-1 bg-gray-100 rounded-full text-sm">
                                                    {item.name} × {item.quantity}
                                                </span>
                                            ))}
                                            {order.items?.length > 3 && (
                                                <span className="px-3 py-1 bg-gray-100 rounded-full text-sm text-gray-500">
                                                    +{order.items.length - 3} more
                                                </span>
                                            )}
                                        </div>

                                        {/* Actions */}
                                        <div className="flex justify-end gap-3">
                                            <button
                                                onClick={() => handleViewDetails(order)}
                                                className="px-4 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors flex items-center gap-2"
                                            >
                                                <FiEye className="w-4 h-4" />
                                                View Details
                                            </button>
                                            {order.status === 'pending' && (
                                                <button
                                                    onClick={() => handleCancelOrder(order._id)}
                                                    className="px-4 py-2 text-red-600 border border-red-600 rounded-lg hover:bg-red-50 transition-colors"
                                                >
                                                    Cancel Order
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* Order Details Modal */}
            {showOrderDetails && selectedOrder && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
                        {/* Modal Header */}
                        <div className="p-6 border-b flex justify-between items-center sticky top-0 bg-white">
                            <div>
                                <h2 className="text-xl font-semibold">Bulk Order Details</h2>
                                <p className="text-sm text-gray-500 font-mono">{selectedOrder._id}</p>
                            </div>
                            <button
                                onClick={() => { setShowOrderDetails(false); setSelectedOrder(null); }}
                                className="p-2 hover:bg-gray-100 rounded-lg"
                            >
                                <FiX className="w-6 h-6" />
                            </button>
                        </div>

                        {/* Order Status */}
                        <div className="p-6 border-b">
                            <h3 className="text-sm font-medium text-gray-500 mb-3">Order Status</h3>
                            {(() => {
                                const statusDetails = getStatusDetails(selectedOrder.status);
                                return (
                                    <div className={`p-4 rounded-xl ${statusDetails.color.replace('text-', 'bg-').replace('800', '50')}`}>
                                        <div className="flex items-center gap-3 mb-2">
                                            {statusDetails.icon}
                                            <span className={`text-lg font-semibold ${statusDetails.color.split(' ')[1]}`}>
                                                {statusDetails.label}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-600">{statusDetails.description}</p>
                                        <p className="text-xs text-gray-500 mt-2">
                                            Ordered on: {new Date(selectedOrder.createdAt).toLocaleString()}
                                        </p>
                                    </div>
                                );
                            })()}
                        </div>

                        {/* Order Items with Stock Status */}
                        <div className="p-6 border-b">
                            <h3 className="text-sm font-medium text-gray-500 mb-3">Order Items & Stock Availability</h3>
                            <div className="space-y-3">
                                {selectedOrder.items?.map((item, idx) => {
                                    const stockInfo = getStockInfo(item);
                                    return (
                                        <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                                            <div className="flex items-center gap-3">
                                                <span className="text-2xl">
                                                    {item.name?.toLowerCase().includes('fruit') || item.category === 'fruit' ? '🍎' :
                                                        item.name?.toLowerCase().includes('onion') || item.category === 'onion' ? '🧅' : '🥬'}
                                                </span>
                                                <div>
                                                    <p className="font-medium">{item.name}</p>
                                                    <p className="text-sm text-gray-500">
                                                        {item.quantity} {item.unit || 'kg'} × ₹{item.price}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-bold">₹{(item.quantity * item.price).toLocaleString()}</p>
                                                <div className={`flex items-center gap-1 text-xs mt-1 ${stockInfo.available ? 'text-green-600' : stockInfo.stock > 0 ? 'text-amber-600' : 'text-red-600'
                                                    }`}>
                                                    {stockInfo.available ? (
                                                        <FiCheckCircle className="w-3 h-3" />
                                                    ) : (
                                                        <FiAlertCircle className="w-3 h-3" />
                                                    )}
                                                    <span>{stockInfo.status}</span>
                                                    <span className="text-gray-400">({stockInfo.stock} in stock)</span>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Order Summary */}
                        <div className="p-6 border-b">
                            <h3 className="text-sm font-medium text-gray-500 mb-3">Order Summary</h3>
                            <div className="space-y-2">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Total Items</span>
                                    <span className="font-medium">{selectedOrder.totalQuantity || selectedOrder.items?.reduce((sum, item) => sum + item.quantity, 0)} units</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Payment Method</span>
                                    <span className="font-medium capitalize">{selectedOrder.paymentMethod?.replace('_', ' ') || 'Bank Transfer'}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Payment Status</span>
                                    <span className={`font-medium capitalize ${selectedOrder.paymentStatus === 'paid' ? 'text-green-600' : 'text-amber-600'}`}>
                                        {selectedOrder.paymentStatus || 'Pending'}
                                    </span>
                                </div>
                                <div className="flex justify-between pt-3 border-t mt-3">
                                    <span className="text-lg font-semibold">Total Amount</span>
                                    <span className="text-2xl font-bold text-green-600">₹{selectedOrder.totalAmount?.toLocaleString()}</span>
                                </div>
                            </div>
                        </div>

                        {/* Delivery Address */}
                        {selectedOrder.deliveryAddress && (
                            <div className="p-6 border-b">
                                <h3 className="text-sm font-medium text-gray-500 mb-3">Delivery Address</h3>
                                <div className="p-4 bg-gray-50 rounded-xl">
                                    <p className="font-medium">{selectedOrder.contactName || selectedOrder.companyName}</p>
                                    <p className="text-sm text-gray-600">{selectedOrder.contactPhone}</p>
                                    <p className="text-sm text-gray-600 mt-2">
                                        {selectedOrder.deliveryAddress.street}, {selectedOrder.deliveryAddress.city}<br />
                                        {selectedOrder.deliveryAddress.state} - {selectedOrder.deliveryAddress.pincode}
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Actions */}
                        <div className="p-6 flex justify-end gap-3">
                            <button
                                onClick={() => { setShowOrderDetails(false); setSelectedOrder(null); }}
                                className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                            >
                                Close
                            </button>
                            {selectedOrder.status === 'pending' && (
                                <button
                                    onClick={() => handleCancelOrder(selectedOrder._id)}
                                    className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                                >
                                    Cancel Order
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BulkOrders;
