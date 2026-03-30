/**
 * Admin - Manage Orders Page
 */

import { useState, useEffect } from 'react';
import { FiEye, FiCheck, FiTruck, FiPackage } from 'react-icons/fi';
import orderService from '../../services/orderService';
import Loading from '../../components/Loading';
import toast from 'react-hot-toast';

const ManageOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('');
    const [selectedOrder, setSelectedOrder] = useState(null);

    useEffect(() => {
        fetchOrders();
    }, [statusFilter]);

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const params = {};
            if (statusFilter) params.status = statusFilter;
            const data = await orderService.getAllOrders(params);
            setOrders(data.orders);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (orderId, status) => {
        try {
            await orderService.updateOrderStatus(orderId, { status });
            toast.success(`Order marked as ${status}`);
            fetchOrders();
            setSelectedOrder(null);
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    const statusColors = {
        pending: 'bg-yellow-100 text-yellow-800',
        confirmed: 'bg-blue-100 text-blue-800',
        processing: 'bg-purple-100 text-purple-800',
        shipped: 'bg-orange-100 text-orange-800',
        delivered: 'bg-green-100 text-green-800',
        cancelled: 'bg-red-100 text-red-800'
    };

    if (loading) return <Loading />;

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Manage Orders</h1>

            {/* Filter */}
            <div className="mb-6">
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg"
                >
                    <option value="">All Orders</option>
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                </select>
            </div>

            {/* Orders Table */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <table className="w-full">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order ID</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Items</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {orders.map((order) => (
                            <tr key={order._id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 font-mono text-sm">{order._id.slice(-8)}</td>
                                <td className="px-6 py-4">
                                    <p className="font-medium">{order.user?.name || 'N/A'}</p>
                                    <p className="text-sm text-gray-500">{order.user?.email}</p>
                                </td>
                                <td className="px-6 py-4">{order.items?.length || 0} items</td>
                                <td className="px-6 py-4 font-semibold">₹{order.totalAmount}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-3 py-1 rounded-full text-xs capitalize ${statusColors[order.status]}`}>
                                        {order.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <button
                                        onClick={() => setSelectedOrder(order)}
                                        className="p-2 text-blue-500 hover:bg-blue-50 rounded"
                                    >
                                        <FiEye className="w-5 h-5" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Order Detail Modal */}
            {selectedOrder && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b flex justify-between items-center">
                            <h2 className="text-xl font-semibold">Order Details</h2>
                            <button onClick={() => setSelectedOrder(null)} className="text-gray-500">✕</button>
                        </div>

                        <div className="p-6">
                            <div className="grid grid-cols-2 gap-4 mb-6">
                                <div>
                                    <p className="text-sm text-gray-500">Order ID</p>
                                    <p className="font-mono">{selectedOrder._id}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Date</p>
                                    <p>{new Date(selectedOrder.createdAt).toLocaleString()}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Customer</p>
                                    <p>{selectedOrder.user?.name}</p>
                                    <p className="text-sm text-gray-500">{selectedOrder.user?.email}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Payment</p>
                                    <p className="capitalize">{selectedOrder.paymentMethod}</p>
                                </div>
                            </div>

                            <h3 className="font-semibold mb-3">Items</h3>
                            <div className="space-y-2 mb-6">
                                {selectedOrder.items?.map((item, i) => (
                                    <div key={i} className="flex justify-between py-2 border-b">
                                        <span>{item.name} x{item.quantity}</span>
                                        <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                                    </div>
                                ))}
                                <div className="flex justify-between font-bold pt-2">
                                    <span>Total</span>
                                    <span>₹{selectedOrder.totalAmount}</span>
                                </div>
                            </div>

                            {selectedOrder.deliveryAddress && (
                                <div className="mb-6">
                                    <h3 className="font-semibold mb-2">Delivery Address</h3>
                                    <p className="text-sm text-gray-600">
                                        {selectedOrder.deliveryAddress.name}, {selectedOrder.deliveryAddress.phone}<br />
                                        {selectedOrder.deliveryAddress.street}, {selectedOrder.deliveryAddress.city}<br />
                                        {selectedOrder.deliveryAddress.state} - {selectedOrder.deliveryAddress.pincode}
                                    </p>
                                </div>
                            )}

                            <h3 className="font-semibold mb-3">Update Status</h3>
                            <div className="flex flex-wrap gap-2">
                                {['confirmed', 'processing', 'shipped', 'delivered'].map((status) => (
                                    <button
                                        key={status}
                                        onClick={() => updateStatus(selectedOrder._id, status)}
                                        disabled={selectedOrder.status === status}
                                        className={`px-4 py-2 rounded-lg capitalize text-sm ${selectedOrder.status === status
                                                ? 'bg-gray-100 text-gray-400'
                                                : 'bg-primary-600 text-white hover:bg-primary-700'
                                            }`}
                                    >
                                        {status === 'confirmed' && <FiCheck className="inline mr-1" />}
                                        {status === 'processing' && <FiPackage className="inline mr-1" />}
                                        {status === 'shipped' && <FiTruck className="inline mr-1" />}
                                        {status}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManageOrders;
