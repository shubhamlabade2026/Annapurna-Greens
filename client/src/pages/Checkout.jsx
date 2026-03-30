/**
 * Checkout Page
 */

import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FiCheck, FiArrowLeft } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import orderService from '../services/orderService';
import toast from 'react-hot-toast';

const Checkout = () => {
    const { cart, getCartTotal, clearCart } = useCart();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [orderPlaced, setOrderPlaced] = useState(false);
    const [orderId, setOrderId] = useState(null);

    const [formData, setFormData] = useState({
        name: user?.name || '',
        phone: user?.phone || '',
        street: user?.address?.street || '',
        city: user?.address?.city || '',
        state: user?.address?.state || '',
        pincode: user?.address?.pincode || '',
        paymentMethod: 'cod',
        notes: ''
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const cartTotal = getCartTotal();
    const deliveryFee = cartTotal > 500 ? 0 : 50;
    const grandTotal = cartTotal + deliveryFee;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Build items array for the order
            const orderItems = cart.items.map(item => ({
                product: item.product._id,
                name: item.product.name,
                price: item.product.price,
                quantity: item.quantity,
                category: item.product.category
            }));

            const orderData = {
                items: orderItems,
                totalAmount: grandTotal,
                deliveryAddress: {
                    name: formData.name,
                    phone: formData.phone,
                    street: formData.street,
                    city: formData.city,
                    state: formData.state,
                    pincode: formData.pincode
                },
                paymentMethod: formData.paymentMethod,
                notes: formData.notes
            };

            const response = await orderService.createOrder(orderData);
            setOrderId(response.order._id);
            setOrderPlaced(true);
            clearCart();
            toast.success('Order placed successfully!');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to place order');
        } finally {
            setLoading(false);
        }
    };

    if (orderPlaced) {
        return (
            <div className="min-h-screen gradient-bg flex items-center justify-center">
                <div className="text-center bg-white rounded-3xl shadow-xl p-12 max-w-md">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <FiCheck className="w-10 h-10 text-green-600" />
                    </div>
                    <h2 className="text-2xl font-display font-bold text-gray-900 mb-2">
                        Order Placed Successfully!
                    </h2>
                    <p className="text-gray-600 mb-6">
                        Thank you for your order. We'll send you a confirmation shortly.
                    </p>
                    <p className="text-sm text-gray-500 mb-6">
                        Order ID: <span className="font-mono font-semibold">{orderId}</span>
                    </p>
                    <div className="flex gap-3">
                        <Link to="/orders" className="flex-1 btn-secondary text-center">
                            View Orders
                        </Link>
                        <Link to="/products" className="flex-1 btn-primary text-center">
                            Continue Shopping
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    if (!cart.items || cart.items.length === 0) {
        return (
            <div className="min-h-screen gradient-bg flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-semibold text-gray-900 mb-2">Your cart is empty</h2>
                    <Link to="/products" className="btn-primary">Shop Now</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen gradient-bg py-8">
            <div className="container-custom">
                <Link to="/cart" className="inline-flex items-center text-gray-600 hover:text-primary-600 mb-6">
                    <FiArrowLeft className="w-5 h-5 mr-2" />
                    Back to Cart
                </Link>

                <h1 className="text-3xl font-display font-bold text-gray-900 mb-8">Checkout</h1>

                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Delivery & Payment Form */}
                    <div className="lg:col-span-2">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Delivery Address */}
                            <div className="bg-white rounded-2xl shadow-lg p-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-6">Delivery Address</h3>

                                <div className="grid md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="input-label">Full Name *</label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            required
                                            className="input-field"
                                        />
                                    </div>
                                    <div>
                                        <label className="input-label">Phone Number *</label>
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            required
                                            className="input-field"
                                        />
                                    </div>
                                </div>

                                <div className="mt-4">
                                    <label className="input-label">Street Address *</label>
                                    <input
                                        type="text"
                                        name="street"
                                        value={formData.street}
                                        onChange={handleChange}
                                        required
                                        className="input-field"
                                        placeholder="House no., Building, Street, Area"
                                    />
                                </div>

                                <div className="grid md:grid-cols-3 gap-4 mt-4">
                                    <div>
                                        <label className="input-label">City *</label>
                                        <input
                                            type="text"
                                            name="city"
                                            value={formData.city}
                                            onChange={handleChange}
                                            required
                                            className="input-field"
                                        />
                                    </div>
                                    <div>
                                        <label className="input-label">State *</label>
                                        <input
                                            type="text"
                                            name="state"
                                            value={formData.state}
                                            onChange={handleChange}
                                            required
                                            className="input-field"
                                        />
                                    </div>
                                    <div>
                                        <label className="input-label">Pincode *</label>
                                        <input
                                            type="text"
                                            name="pincode"
                                            value={formData.pincode}
                                            onChange={handleChange}
                                            required
                                            className="input-field"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Payment Method */}
                            <div className="bg-white rounded-2xl shadow-lg p-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-6">Payment Method</h3>

                                <div className="space-y-3">
                                    {[
                                        { value: 'cod', label: 'Cash on Delivery', icon: '💵' },
                                        { value: 'online', label: 'Online Payment (Coming Soon)', icon: '💳', disabled: true },
                                        { value: 'bank_transfer', label: 'Bank Transfer', icon: '🏦' }
                                    ].map((method) => (
                                        <label
                                            key={method.value}
                                            className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all ${formData.paymentMethod === method.value
                                                ? 'border-primary-600 bg-primary-50'
                                                : 'border-gray-200 hover:border-gray-300'
                                                } ${method.disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                                        >
                                            <input
                                                type="radio"
                                                name="paymentMethod"
                                                value={method.value}
                                                checked={formData.paymentMethod === method.value}
                                                onChange={handleChange}
                                                disabled={method.disabled}
                                                className="w-4 h-4 text-primary-600"
                                            />
                                            <span className="ml-3 text-xl">{method.icon}</span>
                                            <span className="ml-2 font-medium">{method.label}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Notes */}
                            <div className="bg-white rounded-2xl shadow-lg p-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Notes (Optional)</h3>
                                <textarea
                                    name="notes"
                                    value={formData.notes}
                                    onChange={handleChange}
                                    rows="3"
                                    className="input-field"
                                    placeholder="Any special instructions for delivery..."
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full btn-primary py-4 text-lg disabled:opacity-50"
                            >
                                {loading ? 'Placing Order...' : `Place Order - ₹${grandTotal.toFixed(2)}`}
                            </button>
                        </form>
                    </div>

                    {/* Order Summary */}
                    <div>
                        <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
                            <h3 className="text-lg font-semibold text-gray-900 mb-6">Order Summary</h3>

                            <div className="max-h-64 overflow-y-auto space-y-4 mb-6">
                                {cart.items.map((item) => (
                                    item.product && (
                                        <div key={item.product._id} className="flex gap-4">
                                            <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center text-2xl">
                                                {item.product.category === 'fruit' ? '🍎' : '🥬'}
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-medium text-gray-900 line-clamp-1">{item.product.name}</p>
                                                <p className="text-sm text-gray-500">x{item.quantity}</p>
                                            </div>
                                            <span className="font-medium">₹{(item.product.price * item.quantity).toFixed(2)}</span>
                                        </div>
                                    )
                                ))}
                            </div>

                            <div className="border-t pt-4 space-y-3">
                                <div className="flex justify-between text-gray-600">
                                    <span>Subtotal</span>
                                    <span>₹{cartTotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-gray-600">
                                    <span>Delivery</span>
                                    <span>{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</span>
                                </div>
                                <div className="flex justify-between text-lg font-bold pt-3 border-t">
                                    <span>Total</span>
                                    <span className="text-primary-600">₹{grandTotal.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Checkout;
