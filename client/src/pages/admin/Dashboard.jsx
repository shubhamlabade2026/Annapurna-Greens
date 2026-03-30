/**
 * Admin Dashboard
 * Overview with stats, charts, and farmer partners
 * Uses default demo data when API is unavailable
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiUsers, FiPackage, FiShoppingCart, FiDollarSign, FiUserCheck, FiTrendingUp } from 'react-icons/fi';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import api from '../../services/api';

// Default demo data when MongoDB is not available
const DEFAULT_STATS = {
    totalUsers: 156,
    totalProducts: 48,
    totalOrders: 324,
    pendingFarmers: 5,
    totalRevenue: 547800,
    totalProductsSold: 1892
};

const DEFAULT_MONTHLY_TRENDS = [
    { month: 'Aug', year: 2025, revenue: 45000, orders: 32 },
    { month: 'Sep', year: 2025, revenue: 62000, orders: 45 },
    { month: 'Oct', year: 2025, revenue: 78000, orders: 58 },
    { month: 'Nov', year: 2025, revenue: 95000, orders: 72 },
    { month: 'Dec', year: 2025, revenue: 120000, orders: 89 },
    { month: 'Jan', year: 2026, revenue: 147800, orders: 28 }
];

const DEFAULT_FARMERS = [
    { _id: '1', name: 'Rajesh Kumar', email: 'rajesh@farm.com', phone: '9876543210', farmDetails: { farmName: 'Green Valley Farms', farmLocation: 'Nashik, Maharashtra' }, createdAt: '2025-06-15' },
    { _id: '2', name: 'Sunita Patil', email: 'sunita@farm.com', phone: '9876543211', farmDetails: { farmName: 'Patil Organic Farm', farmLocation: 'Pune, Maharashtra' }, createdAt: '2025-07-20' },
    { _id: '3', name: 'Mohan Sharma', email: 'mohan@farm.com', phone: '9876543212', farmDetails: { farmName: 'Sharma Agro', farmLocation: 'Kolhapur, Maharashtra' }, createdAt: '2025-08-10' },
    { _id: '4', name: 'Lakshmi Devi', email: 'lakshmi@farm.com', phone: '9876543213', farmDetails: { farmName: 'Devi Fresh Produce', farmLocation: 'Satara, Maharashtra' }, createdAt: '2025-09-05' },
    { _id: '5', name: 'Ganesh Pawar', email: 'ganesh@farm.com', phone: '9876543214', farmDetails: { farmName: 'Pawar Vegetable Farm', farmLocation: 'Sangli, Maharashtra' }, createdAt: '2025-10-12' }
];

const DEFAULT_ORDERS = [
    { _id: 'ord001abc123', user: { name: 'Amit Singh' }, totalAmount: 2450, status: 'delivered', createdAt: '2026-01-14' },
    { _id: 'ord002def456', user: { name: 'Priya Sharma' }, totalAmount: 1850, status: 'processing', createdAt: '2026-01-13' },
    { _id: 'ord003ghi789', user: { name: 'Vikram Patel' }, totalAmount: 3200, status: 'pending', createdAt: '2026-01-13' },
    { _id: 'ord004jkl012', user: { name: 'Neha Gupta' }, totalAmount: 1100, status: 'shipped', createdAt: '2026-01-12' },
    { _id: 'ord005mno345', user: { name: 'Rahul Verma' }, totalAmount: 4500, status: 'delivered', createdAt: '2026-01-11' }
];

const Dashboard = () => {
    const [stats, setStats] = useState(DEFAULT_STATS);
    const [monthlyTrends, setMonthlyTrends] = useState(DEFAULT_MONTHLY_TRENDS);
    const [farmers, setFarmers] = useState(DEFAULT_FARMERS);
    const [recentOrders, setRecentOrders] = useState(DEFAULT_ORDERS);
    const [loading, setLoading] = useState(true);
    const [usingDemoData, setUsingDemoData] = useState(false);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            // Try to fetch real data from API
            const [usersRes, productsRes, ordersRes, farmersRes, adminStatsRes] = await Promise.all([
                api.get('/users?limit=1'),
                api.get('/products?limit=1'),
                api.get('/orders/admin/all?limit=5'),
                api.get('/users/pending-farmers'),
                api.get('/admin/stats')
            ]);

            setStats({
                totalUsers: usersRes.data.total || 0,
                totalProducts: productsRes.data.total || 0,
                totalOrders: ordersRes.data.total || 0,
                pendingFarmers: farmersRes.data.count || 0,
                totalRevenue: adminStatsRes.data.stats?.totalRevenue || 0,
                totalProductsSold: adminStatsRes.data.stats?.totalProductsSold || 0
            });

            setMonthlyTrends(adminStatsRes.data.monthlyTrends || DEFAULT_MONTHLY_TRENDS);
            setFarmers(adminStatsRes.data.farmers || DEFAULT_FARMERS);
            setRecentOrders(ordersRes.data.orders || DEFAULT_ORDERS);
            setUsingDemoData(false);
        } catch (error) {
            console.log('Using demo data - API unavailable:', error.message);
            // Keep default demo data
            setUsingDemoData(true);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(amount);
    };

    const statCards = [
        { label: 'Total Revenue', value: formatCurrency(stats.totalRevenue), icon: FiDollarSign, color: 'bg-gradient-to-r from-green-500 to-emerald-600', link: '/admin/orders' },
        { label: 'Products Sold', value: stats.totalProductsSold, icon: FiPackage, color: 'bg-gradient-to-r from-blue-500 to-cyan-600', link: '/admin/orders' },
        { label: 'Total Orders', value: stats.totalOrders, icon: FiShoppingCart, color: 'bg-gradient-to-r from-purple-500 to-pink-600', link: '/admin/orders' },
        { label: 'Total Users', value: stats.totalUsers, icon: FiUsers, color: 'bg-gradient-to-r from-orange-500 to-amber-600', link: '/admin/users' },
        { label: 'Pending Farmers', value: stats.pendingFarmers, icon: FiUserCheck, color: 'bg-gradient-to-r from-red-500 to-rose-600', link: '/admin/farmers' },
    ];

    return (
        <div className="p-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                <p className="text-gray-600">Welcome to Annapurna Greens Admin Panel</p>
                {usingDemoData && (
                    <div className="mt-2 inline-flex items-center px-3 py-1 rounded-full text-sm bg-amber-100 text-amber-800">
                        📊 Showing demo data - Database not connected
                    </div>
                )}
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
                {statCards.map((stat, index) => (
                    <Link
                        key={index}
                        to={stat.link}
                        className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-all hover:-translate-y-1"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">{stat.label}</p>
                                <p className="text-2xl font-bold text-gray-900 mt-1">
                                    {loading ? '...' : stat.value}
                                </p>
                            </div>
                            <div className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center shadow-lg`}>
                                <stat.icon className="w-6 h-6 text-white" />
                            </div>
                        </div>
                    </Link>
                ))}
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Revenue Trend Chart */}
                <div className="bg-white rounded-xl shadow-md p-6">
                    <h2 className="text-lg font-semibold mb-4 flex items-center">
                        <FiTrendingUp className="mr-2 text-green-600" />
                        Revenue Trend (Last 6 Months)
                    </h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <AreaChart data={monthlyTrends}>
                            <defs>
                                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.8} />
                                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                            <XAxis dataKey="month" stroke="#9CA3AF" />
                            <YAxis stroke="#9CA3AF" tickFormatter={(value) => `₹${value / 1000}k`} />
                            <Tooltip
                                formatter={(value) => [formatCurrency(value), 'Revenue']}
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}
                            />
                            <Area
                                type="monotone"
                                dataKey="revenue"
                                stroke="#10B981"
                                fillOpacity={1}
                                fill="url(#colorRevenue)"
                                strokeWidth={2}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                {/* Orders Chart */}
                <div className="bg-white rounded-xl shadow-md p-6">
                    <h2 className="text-lg font-semibold mb-4 flex items-center">
                        <FiShoppingCart className="mr-2 text-purple-600" />
                        Orders per Month
                    </h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={monthlyTrends}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                            <XAxis dataKey="month" stroke="#9CA3AF" />
                            <YAxis stroke="#9CA3AF" />
                            <Tooltip
                                formatter={(value) => [value, 'Orders']}
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}
                            />
                            <Bar
                                dataKey="orders"
                                fill="#8B5CF6"
                                radius={[4, 4, 0, 0]}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Farmer Partners Section */}
            <div className="bg-white rounded-xl shadow-md mb-8">
                <div className="p-6 border-b flex justify-between items-center">
                    <h2 className="text-lg font-semibold flex items-center">
                        <FiUsers className="mr-2 text-green-600" />
                        Farmer Partners ({farmers.length})
                    </h2>
                    <Link to="/admin/farmers" className="text-primary-600 text-sm hover:underline">
                        View All
                    </Link>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Farmer Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Farm Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contact</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Joined</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {farmers.slice(0, 5).map((farmer) => (
                                <tr key={farmer._id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center">
                                            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mr-3">
                                                <span className="text-green-600 font-semibold">
                                                    {farmer.name?.charAt(0).toUpperCase()}
                                                </span>
                                            </div>
                                            <span className="font-medium">{farmer.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-sm">{farmer.farmDetails?.farmName || 'N/A'}</td>
                                    <td className="px-6 py-4 text-sm">{farmer.farmDetails?.farmLocation || 'N/A'}</td>
                                    <td className="px-6 py-4 text-sm">{farmer.phone || farmer.email}</td>
                                    <td className="px-6 py-4 text-sm text-gray-500">
                                        {new Date(farmer.createdAt).toLocaleDateString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Recent Orders */}
            <div className="bg-white rounded-xl shadow-md">
                <div className="p-6 border-b flex justify-between items-center">
                    <h2 className="text-lg font-semibold">Recent Orders</h2>
                    <Link to="/admin/orders" className="text-primary-600 text-sm hover:underline">
                        View All
                    </Link>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order ID</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {recentOrders.map((order) => (
                                <tr key={order._id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 text-sm font-mono">{order._id.slice(-8)}</td>
                                    <td className="px-6 py-4 text-sm">{order.user?.name || 'N/A'}</td>
                                    <td className="px-6 py-4 text-sm font-semibold">₹{order.totalAmount}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 text-xs rounded-full capitalize ${order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                                            order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                                order.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                                                    'bg-blue-100 text-blue-800'
                                            }`}>
                                            {order.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-500">
                                        {new Date(order.createdAt).toLocaleDateString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
