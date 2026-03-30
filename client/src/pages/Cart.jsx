/**
 * Cart Page
 */

import { Link } from 'react-router-dom';
import { FiMinus, FiPlus, FiTrash2, FiShoppingBag, FiArrowRight } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const Cart = () => {
    const { cart, updateQuantity, removeFromCart, getCartTotal } = useCart();
    const { isAuthenticated } = useAuth();

    if (!isAuthenticated) {
        return (
            <div className="min-h-screen gradient-bg flex items-center justify-center">
                <div className="text-center">
                    <div className="text-6xl mb-4">🛒</div>
                    <h2 className="text-2xl font-semibold text-gray-900 mb-2">Please Login</h2>
                    <p className="text-gray-600 mb-6">Login to view your cart and checkout</p>
                    <Link to="/login" className="btn-primary">Login</Link>
                </div>
            </div>
        );
    }

    if (!cart.items || cart.items.length === 0) {
        return (
            <div className="min-h-screen gradient-bg flex items-center justify-center">
                <div className="text-center">
                    <div className="text-6xl mb-4">🛒</div>
                    <h2 className="text-2xl font-semibold text-gray-900 mb-2">Your cart is empty</h2>
                    <p className="text-gray-600 mb-6">Add some fresh organic produce to get started!</p>
                    <Link to="/products" className="btn-primary inline-flex items-center">
                        <FiShoppingBag className="w-5 h-5 mr-2" />
                        Start Shopping
                    </Link>
                </div>
            </div>
        );
    }

    const cartTotal = getCartTotal();
    const deliveryFee = cartTotal > 500 ? 0 : 50;
    const grandTotal = cartTotal + deliveryFee;

    return (
        <div className="min-h-screen gradient-bg py-8">
            <div className="container-custom">
                <h1 className="text-3xl font-display font-bold text-gray-900 mb-8">Shopping Cart</h1>

                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Cart Items */}
                    <div className="lg:col-span-2 space-y-4">
                        {cart.items.map((item) => {
                            if (!item.product) return null;
                            const imageUrl = item.product.image && item.product.image !== 'default-product.jpg'
                                ? `http://localhost:5000/uploads/${item.product.image}`
                                : `https://placehold.co/100x100/22c55e/white?text=${encodeURIComponent(item.product.name?.charAt(0) || 'P')}`;

                            return (
                                <div key={item.product._id} className="bg-white rounded-2xl shadow-lg p-6 flex gap-6">
                                    <img
                                        src={imageUrl}
                                        alt={item.product.name}
                                        className="w-24 h-24 object-cover rounded-xl"
                                    />

                                    <div className="flex-1">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h3 className="font-semibold text-gray-900">{item.product.name}</h3>
                                                <p className="text-sm text-gray-500">₹{item.product.price} per {item.product.unit}</p>
                                            </div>
                                            <button
                                                onClick={() => removeFromCart(item.product._id)}
                                                className="text-red-500 hover:text-red-600 p-2"
                                            >
                                                <FiTrash2 className="w-5 h-5" />
                                            </button>
                                        </div>

                                        <div className="flex items-center justify-between mt-4">
                                            <div className="flex items-center border border-gray-300 rounded-lg">
                                                <button
                                                    onClick={() => updateQuantity(item.product._id, item.quantity - 1)}
                                                    className="px-3 py-2 text-gray-600 hover:text-primary-600"
                                                >
                                                    <FiMinus className="w-4 h-4" />
                                                </button>
                                                <span className="px-4 py-2 font-medium">{item.quantity}</span>
                                                <button
                                                    onClick={() => updateQuantity(item.product._id, item.quantity + 1)}
                                                    className="px-3 py-2 text-gray-600 hover:text-primary-600"
                                                >
                                                    <FiPlus className="w-4 h-4" />
                                                </button>
                                            </div>
                                            <span className="text-lg font-bold text-primary-600">
                                                ₹{(item.product.price * item.quantity).toFixed(2)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Order Summary */}
                    <div>
                        <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
                            <h3 className="text-lg font-semibold text-gray-900 mb-6">Order Summary</h3>

                            <div className="space-y-4 mb-6">
                                <div className="flex justify-between text-gray-600">
                                    <span>Subtotal</span>
                                    <span>₹{cartTotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-gray-600">
                                    <span>Delivery Fee</span>
                                    <span>{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</span>
                                </div>
                                {deliveryFee === 0 && (
                                    <p className="text-sm text-green-600">🎉 Free delivery on orders above ₹500!</p>
                                )}
                                <div className="border-t pt-4 flex justify-between">
                                    <span className="text-lg font-semibold">Total</span>
                                    <span className="text-2xl font-bold text-primary-600">₹{grandTotal.toFixed(2)}</span>
                                </div>
                            </div>

                            <Link
                                to="/checkout"
                                className="w-full btn-primary flex items-center justify-center"
                            >
                                Proceed to Checkout
                                <FiArrowRight className="w-5 h-5 ml-2" />
                            </Link>

                            <Link to="/products" className="block text-center text-primary-600 text-sm mt-4 hover:underline">
                                Continue Shopping
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Cart;
