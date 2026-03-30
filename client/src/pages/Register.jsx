/**
 * Register Page
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiUser, FiMail, FiLock, FiPhone, FiEye, FiEyeOff } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        phone: '',
        role: 'customer',
        farmDetails: {
            farmName: '',
            farmLocation: '',
            farmSize: ''
        }
    });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name.startsWith('farm')) {
            setFormData({
                ...formData,
                farmDetails: { ...formData.farmDetails, [name]: value }
            });
        } else {
            setFormData({ ...formData, [name]: value });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (formData.password !== formData.confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }

        setLoading(true);

        try {
            const userData = {
                name: formData.name,
                email: formData.email,
                password: formData.password,
                phone: formData.phone,
                role: formData.role,
                ...(formData.role === 'farmer' && { farmDetails: formData.farmDetails })
            };

            await register(userData);

            if (formData.role === 'farmer') {
                toast.success('Registration successful! Your farmer account is pending approval.');
            } else {
                toast.success('Registration successful!');
            }
            navigate('/');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen gradient-bg flex items-center justify-center py-12 px-4">
            <div className="max-w-lg w-full">
                <div className="bg-white rounded-3xl shadow-xl p-8">
                    {/* Header */}
                    <div className="text-center mb-8">
                        <Link to="/" className="inline-block mb-6">
                            <img src="/logo.png" alt="Annapurna Greens" className="h-20 w-auto mx-auto" />
                        </Link>
                        <h1 className="text-2xl font-display font-bold text-gray-900 mb-2">
                            Create Account
                        </h1>
                        <p className="text-gray-600">
                            Join Annapurna Greens for fresh organic produce
                        </p>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Role Selection */}
                        <div>
                            <label className="input-label">I want to join as</label>
                            <div className="grid grid-cols-3 gap-3">
                                {['customer', 'dealer', 'farmer'].map((role) => (
                                    <button
                                        key={role}
                                        type="button"
                                        onClick={() => setFormData({ ...formData, role })}
                                        className={`py-3 px-4 rounded-lg border-2 text-sm font-medium capitalize transition-all ${formData.role === role
                                            ? 'border-primary-600 bg-primary-50 text-primary-700'
                                            : 'border-gray-200 text-gray-600 hover:border-gray-300'
                                            }`}
                                    >
                                        {role}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="input-label">Full Name</label>
                                <div className="relative">
                                    <FiUser className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                        className="input-field pl-11"
                                        placeholder="John Doe"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="input-label">Phone</label>
                                <div className="relative">
                                    <FiPhone className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        className="input-field pl-11"
                                        placeholder="+91 98765..."
                                    />
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="input-label">Email Address</label>
                            <div className="relative">
                                <FiMail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    className="input-field pl-11"
                                    placeholder="you@example.com"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="input-label">Password</label>
                                <div className="relative">
                                    <FiLock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        required
                                        minLength={6}
                                        className="input-field pl-11"
                                        placeholder="••••••••"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="input-label">Confirm Password</label>
                                <div className="relative">
                                    <FiLock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        name="confirmPassword"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        required
                                        className="input-field pl-11"
                                        placeholder="••••••••"
                                    />
                                </div>
                            </div>
                        </div>

                        <label className="flex items-center text-sm text-gray-600 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={showPassword}
                                onChange={() => setShowPassword(!showPassword)}
                                className="mr-2"
                            />
                            Show passwords
                        </label>

                        {/* Farmer Details */}
                        {formData.role === 'farmer' && (
                            <div className="p-4 bg-primary-50 rounded-xl space-y-4">
                                <h3 className="font-semibold text-gray-900">Farm Details</h3>
                                <div>
                                    <label className="input-label">Farm Name</label>
                                    <input
                                        type="text"
                                        name="farmName"
                                        value={formData.farmDetails.farmName}
                                        onChange={handleChange}
                                        className="input-field"
                                        placeholder="Green Valley Organic Farm"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="input-label">Location</label>
                                        <input
                                            type="text"
                                            name="farmLocation"
                                            value={formData.farmDetails.farmLocation}
                                            onChange={handleChange}
                                            className="input-field"
                                            placeholder="City, State"
                                        />
                                    </div>
                                    <div>
                                        <label className="input-label">Farm Size</label>
                                        <input
                                            type="text"
                                            name="farmSize"
                                            value={formData.farmDetails.farmSize}
                                            onChange={handleChange}
                                            className="input-field"
                                            placeholder="10 Acres"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full btn-primary disabled:opacity-50"
                        >
                            {loading ? 'Creating Account...' : 'Create Account'}
                        </button>
                    </form>

                    {/* Footer */}
                    <p className="text-center text-gray-600 mt-6">
                        Already have an account?{' '}
                        <Link to="/login" className="text-primary-600 font-medium hover:underline">
                            Sign in
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;
