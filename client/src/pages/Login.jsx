/**
 * Login Page
 */

import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FiMail, FiLock, FiEye, FiEyeOff, FiShield } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [isAdminLogin, setIsAdminLogin] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const from = location.state?.from?.pathname || '/';

    // Demo credentials (work without MongoDB)
    const DEMO_CREDENTIALS = {
        admin: { email: 'admin@annapurnagreens.com', password: 'Admin@123', name: 'Admin', role: 'admin' },
        customer: { email: 'customer@demo.com', password: 'Customer@123', name: 'Priya Sharma', role: 'customer' },
        farmer: { email: 'farmer@demo.com', password: 'Farmer@123', name: 'Rajesh Kumar', role: 'farmer', farmDetails: { farmName: 'Green Valley Farms', farmLocation: 'Nashik, Maharashtra' } },
        dealer: { email: 'dealer@demo.com', password: 'Dealer@123', name: 'Vikram Patel', role: 'dealer', businessName: 'Fresh Mart Distributors' }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        // Helper to find matching demo credentials
        const findDemoUser = () => {
            for (const [key, creds] of Object.entries(DEMO_CREDENTIALS)) {
                if (email === creds.email && password === creds.password) {
                    if (isAdminLogin && key !== 'admin') continue;
                    return { ...creds, id: `demo-${key}-001`, isApproved: true };
                }
            }
            return null;
        };

        try {
            // Check for demo login first
            const demoUser = findDemoUser();
            if (demoUser) {
                localStorage.setItem('token', `demo-${demoUser.role}-token`);
                localStorage.setItem('demoUser', JSON.stringify(demoUser));
                toast.success(`Welcome, ${demoUser.name}! (Demo Mode)`);
                window.location.href = demoUser.role === 'admin' ? '/admin' : from;
                return;
            }

            const response = await login(email, password);
            toast.success('Login successful!');

            if (response.user?.role === 'admin') {
                navigate('/admin', { replace: true });
            } else {
                navigate(from, { replace: true });
            }
        } catch (error) {
            // If API fails, try demo credentials
            const demoUser = findDemoUser();
            if (demoUser) {
                localStorage.setItem('token', `demo-${demoUser.role}-token`);
                localStorage.setItem('demoUser', JSON.stringify(demoUser));
                toast.success(`Welcome, ${demoUser.name}! (Demo Mode)`);
                window.location.href = demoUser.role === 'admin' ? '/admin' : from;
                return;
            }

            toast.error(error.response?.data?.message || 'Login failed. Try: customer@demo.com / Customer@123');
        } finally {
            setLoading(false);
        }
    };

    const handleAdminLoginClick = () => {
        setIsAdminLogin(true);
        setEmail('');
        setPassword('');
    };

    const handleBackToUserLogin = () => {
        setIsAdminLogin(false);
        setEmail('');
        setPassword('');
    };

    return (
        <div className="min-h-screen gradient-bg flex items-center justify-center py-12 px-4">
            <div className="max-w-md w-full">
                <div className="bg-white rounded-3xl shadow-xl p-8">
                    {/* Header */}
                    <div className="text-center mb-8">
                        <Link to="/" className="inline-block mb-6">
                            <img src="/logo.png" alt="Annapurna Greens" className="h-20 w-auto mx-auto" />
                        </Link>
                        {isAdminLogin ? (
                            <>
                                <div className="flex items-center justify-center mb-4">
                                    <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-full flex items-center justify-center">
                                        <FiShield className="w-6 h-6 text-white" />
                                    </div>
                                </div>
                                <h1 className="text-2xl font-display font-bold text-gray-900 mb-2">
                                    Admin Login
                                </h1>
                                <p className="text-gray-600">
                                    Sign in to access the admin dashboard
                                </p>
                            </>
                        ) : (
                            <>
                                <h1 className="text-2xl font-display font-bold text-gray-900 mb-2">
                                    Welcome Back
                                </h1>
                                <p className="text-gray-600">
                                    Sign in to continue shopping fresh organic produce
                                </p>
                            </>
                        )}
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="input-label">Email Address</label>
                            <div className="relative">
                                <FiMail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    className="input-field pl-11"
                                    placeholder={isAdminLogin ? "admin@annapurnagreens.com" : "you@example.com"}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="input-label">Password</label>
                            <div className="relative">
                                <FiLock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    className="input-field pl-11 pr-11"
                                    placeholder="Enter your password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                >
                                    {showPassword ? <FiEyeOff /> : <FiEye />}
                                </button>
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <label className="flex items-center">
                                <input type="checkbox" className="w-4 h-4 text-primary-600 border-gray-300 rounded" />
                                <span className="ml-2 text-sm text-gray-600">Remember me</span>
                            </label>
                            <a href="#" className="text-sm text-primary-600 hover:underline">
                                Forgot password?
                            </a>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full disabled:opacity-50 ${isAdminLogin
                                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200'
                                : 'btn-primary'
                                }`}
                        >
                            {loading ? 'Signing in...' : (isAdminLogin ? 'Sign In as Admin' : 'Sign In')}
                        </button>
                    </form>

                    {/* Admin Login Toggle */}
                    {!isAdminLogin ? (
                        <div className="mt-6 pt-6 border-t border-gray-100">
                            <button
                                onClick={handleAdminLoginClick}
                                className="w-full flex items-center justify-center space-x-2 py-3 px-4 border-2 border-purple-200 text-purple-700 rounded-xl hover:bg-purple-50 transition-colors"
                            >
                                <FiShield className="w-5 h-5" />
                                <span className="font-medium">Admin Login</span>
                            </button>
                        </div>
                    ) : (
                        <div className="mt-6">
                            <button
                                onClick={handleBackToUserLogin}
                                className="w-full text-center text-sm text-gray-600 hover:text-gray-900"
                            >
                                ← Back to User Login
                            </button>
                        </div>
                    )}

                    {/* Footer */}
                    {!isAdminLogin && (
                        <p className="text-center text-gray-600 mt-6">
                            Don't have an account?{' '}
                            <Link to="/register" className="text-primary-600 font-medium hover:underline">
                                Sign up
                            </Link>
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Login;

