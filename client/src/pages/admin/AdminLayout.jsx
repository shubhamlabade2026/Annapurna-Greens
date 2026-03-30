/**
 * Admin Layout Component
 * Sidebar navigation for admin dashboard
 */

import { NavLink, Outlet, Navigate } from 'react-router-dom';
import { FiHome, FiUsers, FiPackage, FiShoppingCart, FiUserCheck, FiBarChart2 } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

const AdminLayout = () => {
    const { user, isAdmin } = useAuth();

    if (!isAdmin) {
        return <Navigate to="/" replace />;
    }

    const navItems = [
        { to: '/admin', icon: FiHome, label: 'Dashboard', end: true },
        { to: '/admin/users', icon: FiUsers, label: 'Manage Users' },
        { to: '/admin/farmers', icon: FiUserCheck, label: 'Approve Farmers' },
        { to: '/admin/products', icon: FiPackage, label: 'Manage Products' },
        { to: '/admin/orders', icon: FiShoppingCart, label: 'Manage Orders' },
        { to: '/admin/stock', icon: FiBarChart2, label: 'Stock Management' },
    ];

    return (
        <div className="min-h-screen bg-gray-100 flex">
            {/* Sidebar */}
            <aside className="w-64 bg-gray-900 text-white flex-shrink-0">
                <div className="p-4">
                    <img src="/logo.png" alt="Annapurna Greens" className="h-16 w-auto" />
                    <p className="text-xs text-gray-400 mt-2">Admin Panel</p>
                </div>

                <nav className="mt-4">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.end}
                            className={({ isActive }) =>
                                `flex items-center space-x-3 px-6 py-3 text-sm transition-colors ${isActive
                                    ? 'bg-primary-600 text-white border-r-4 border-primary-400'
                                    : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                                }`
                            }
                        >
                            <item.icon className="w-5 h-5" />
                            <span>{item.label}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="absolute bottom-0 left-0 right-0 p-6">
                    <div className="bg-gray-800 rounded-lg p-4">
                        <p className="text-sm text-gray-400">Logged in as</p>
                        <p className="font-medium">{user?.name}</p>
                        <p className="text-xs text-gray-500">{user?.email}</p>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto">
                <Outlet />
            </main>
        </div>
    );
};

export default AdminLayout;
