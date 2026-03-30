/**
 * My Orders Page
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiPackage, FiClock, FiCheck, FiTruck, FiX } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import orderService from '../services/orderService';
import Loading from '../components/Loading';
import toast from 'react-hot-toast';

const Orders = () => {
    const { isAuthenticated } = useAuth();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (isAuthenticated) {
            fetchOrders();
        }
    }, [isAuthenticated]);

    const fetchOrders = async () => {
        try {
            const data = await orderService.getMyOrders();
            setOrders(data.orders);
        } catch (error) {
            console.error('Error fetching orders:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCancelOrder = async (orderId) => {
        if (!confirm('Are you sure you want to cancel this order?')) return;

        try {
            await orderService.cancelOrder(orderId);
            toast.success('Order cancelled');
            fetchOrders();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to cancel order');
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'pending': return <FiClock className="w-5 h-5 text-yellow-500" />;
            case 'confirmed': return <FiCheck className="w-5 h-5 text-blue-500" />;
            case 'processing': return <FiPackage className="w-5 h-5 text-purple-500" />;
            case 'shipped': return <FiTruck className="w-5 h-5 text-orange-500" />;
            case 'delivered': return <FiCheck className="w-5 h-5 text-green-500" />;
            case 'cancelled': return <FiX className="w-5 h-5 text-red-500" />;
            default: return <FiClock className="w-5 h-5 text-gray-500" />;
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending': return 'bg-yellow-100 text-yellow-800';
            case 'confirmed': return 'bg-blue-100 text-blue-800';
            case 'processing': return 'bg-purple-100 text-purple-800';
            case 'shipped': return 'bg-orange-100 text-orange-800';
            case 'delivered': return 'bg-green-100 text-green-800';
            case 'cancelled': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    if (!isAuthenticated) {
        return (
            <div className="min-h-screen gradient-bg flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-semibold text-gray-900 mb-4">Please Login</h2>
                    <Link to="/login" className="btn-primary">Login</Link>
                </div>
            </div>
        );
    }

    if (loading) return <Loading />;

    return (
        <div className="min-h-screen gradient-bg py-8">
            <div className="container-custom">
                <h1 className="text-3xl font-display font-bold text-gray-900 mb-8">My Orders</h1>

                {orders.length === 0 ? (
                    <div className="text-center py-16 bg-white rounded-2xl shadow-lg">
                        <FiPackage className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <h2 className="text-xl font-semibold text-gray-900 mb-2">No orders yet</h2>
                        <p className="text-gray-500 mb-6">Start shopping to see your orders here</p>
                        <Link to="/products" className="btn-primary">Shop Now</Link>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {orders.map((order) => (
                            <div key={order._id} className="bg-white rounded-2xl shadow-lg overflow-hidden">
                                {/* Order Header */}
                                <div className="p-6 border-b bg-gray-50 flex flex-wrap items-center justify-between gap-4">
                                    <div>
                                        <p className="text-sm text-gray-500">Order ID</p>
                                        <p className="font-mono font-semibold">{order._id}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Date</p>
                                        <p className="font-medium">{new Date(order.createdAt).toLocaleDateString()}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Total</p>
                                        <p className="font-bold text-primary-600">₹{order.totalAmount.toFixed(2)}</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {getStatusIcon(order.status)}
                                        <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${getStatusColor(order.status)}`}>
                                            {order.status}
                                        </span>
                                    </div>
                                </div>

                                {/* Order Items */}
                                <div className="p-6">
                                    <div className="space-y-4">
                                        {order.items.map((item, index) => (
                                            <div key={index} className="flex items-center gap-4">
                                                <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center text-2xl">
                                                    {item.name?.includes('fruit') || item.category === 'fruit' ? '🍎' : '🥬'}
                                                </div>
                                                <div className="flex-1">
                                                    <p className="font-medium">{item.name}</p>
                                                    <p className="text-sm text-gray-500">Qty: {item.quantity} × ₹{item.price}</p>
                                                </div>
                                                <span className="font-semibold">₹{(item.quantity * item.price).toFixed(2)}</span>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Delivery Address */}
                                    {order.deliveryAddress && (
                                        <div className="mt-6 pt-6 border-t">
                                            <p className="text-sm text-gray-500 mb-2">Delivery Address</p>
                                            <p className="text-gray-700">
                                                {order.deliveryAddress.name}, {order.deliveryAddress.phone}<br />
                                                {order.deliveryAddress.street}, {order.deliveryAddress.city}<br />
                                                {order.deliveryAddress.state} - {order.deliveryAddress.pincode}
                                            </p>
                                        </div>
                                    )}

                                    {/* Actions */}
                                    {order.status === 'pending' && (
                                        <div className="mt-6 pt-6 border-t flex justify-end">
                                            <button
                                                onClick={() => handleCancelOrder(order._id)}
                                                className="px-4 py-2 text-red-600 border border-red-600 rounded-lg hover:bg-red-50 transition-colors"
                                            >
                                                Cancel Order
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Orders;
