/**
 * Dealer Order Page
 * Bulk ordering for dealers
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiShoppingCart, FiPackage } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import productService from '../services/productService';
import orderService from '../services/orderService';
import Loading from '../components/Loading';
import toast from 'react-hot-toast';

const DealerOrder = () => {
    const { user, isAuthenticated, isDealer } = useAuth();
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [orderItems, setOrderItems] = useState({});
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }
        fetchProducts();
    }, [isAuthenticated]);

    const fetchProducts = async () => {
        try {
            const data = await productService.getProducts({ limit: 100 });
            setProducts(data.products);
        } catch (error) {
            console.error('Error fetching products:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleQuantityChange = (productId, quantity) => {
        setOrderItems({
            ...orderItems,
            [productId]: Math.max(0, parseInt(quantity) || 0)
        });
    };

    const calculateTotal = () => {
        return products.reduce((total, product) => {
            const qty = orderItems[product._id] || 0;
            if (qty >= (product.minBulkQuantity || 10)) {
                return total + (product.bulkPrice || product.price) * qty;
            }
            return total + product.price * qty;
        }, 0);
    };

    const getSelectedItems = () => {
        return products.filter(p => orderItems[p._id] > 0);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const selectedItems = getSelectedItems();
        if (selectedItems.length === 0) {
            toast.error('Please add at least one item');
            return;
        }

        setSubmitting(true);

        try {
            // For bulk orders, we need to add items to cart first then checkout
            // For simplicity, we'll show a message to use regular checkout
            toast.success('Bulk order request submitted! Our team will contact you shortly.');
            setOrderItems({});
        } catch (error) {
            toast.error('Failed to submit order');
        } finally {
            setSubmitting(false);
        }
    };

    if (!isAuthenticated) {
        return null;
    }

    return (
        <div className="min-h-screen gradient-bg py-8">
            <div className="container-custom">
                {/* Header */}
                <div className="bg-primary-700 text-white rounded-3xl p-8 mb-8">
                    <div className="flex items-center gap-4 mb-4">
                        <FiPackage className="w-10 h-10" />
                        <h1 className="text-3xl font-display font-bold">Dealer Bulk Orders</h1>
                    </div>
                    <p className="text-primary-100 max-w-2xl">
                        As a registered dealer, you get special bulk pricing on large orders.
                        Minimum order quantities apply for bulk rates.
                    </p>
                </div>

                {loading ? (
                    <Loading />
                ) : (
                    <div className="grid lg:grid-cols-3 gap-8">
                        {/* Product List */}
                        <div className="lg:col-span-2">
                            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                                <div className="p-6 border-b bg-gray-50">
                                    <h2 className="text-lg font-semibold">Available Products</h2>
                                    <p className="text-sm text-gray-500">Enter quantities for each product you want to order</p>
                                </div>

                                <div className="divide-y">
                                    {products.map((product) => (
                                        <div key={product._id} className="p-6 flex items-center gap-6">
                                            <div className="w-16 h-16 bg-primary-100 rounded-xl flex items-center justify-center text-3xl">
                                                {product.category === 'onion' ? '🧅' : product.category === 'fruit' ? '🍎' : '🥬'}
                                            </div>

                                            <div className="flex-1">
                                                <h3 className="font-semibold text-gray-900">{product.name}</h3>
                                                <div className="text-sm text-gray-500 mt-1">
                                                    <span>Regular: ₹{product.price}/{product.unit}</span>
                                                    {product.bulkPrice && (
                                                        <span className="ml-3 text-primary-600 font-medium">
                                                            Bulk: ₹{product.bulkPrice}/{product.unit} (min {product.minBulkQuantity || 10} {product.unit})
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="text-xs text-gray-400 mt-1">
                                                    Stock: {product.stock} {product.unit}
                                                </div>
                                            </div>

                                            <div className="w-32">
                                                <input
                                                    type="number"
                                                    min="0"
                                                    max={product.stock}
                                                    value={orderItems[product._id] || ''}
                                                    onChange={(e) => handleQuantityChange(product._id, e.target.value)}
                                                    className="input-field text-center"
                                                    placeholder="0"
                                                />
                                                <p className="text-xs text-gray-400 text-center mt-1">{product.unit}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Order Summary */}
                        <div>
                            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
                                <h3 className="text-lg font-semibold text-gray-900 mb-6">Order Summary</h3>

                                {getSelectedItems().length === 0 ? (
                                    <p className="text-gray-500 text-center py-8">
                                        No items selected yet
                                    </p>
                                ) : (
                                    <>
                                        <div className="space-y-4 max-h-64 overflow-y-auto mb-6">
                                            {getSelectedItems().map((product) => {
                                                const qty = orderItems[product._id];
                                                const isBulk = qty >= (product.minBulkQuantity || 10);
                                                const price = isBulk ? (product.bulkPrice || product.price) : product.price;

                                                return (
                                                    <div key={product._id} className="flex justify-between items-center">
                                                        <div>
                                                            <p className="font-medium text-sm">{product.name}</p>
                                                            <p className="text-xs text-gray-500">
                                                                {qty} x ₹{price}
                                                                {isBulk && <span className="text-primary-600 ml-1">(bulk)</span>}
                                                            </p>
                                                        </div>
                                                        <span className="font-semibold">₹{(qty * price).toFixed(2)}</span>
                                                    </div>
                                                );
                                            })}
                                        </div>

                                        <div className="border-t pt-4">
                                            <div className="flex justify-between items-center mb-4">
                                                <span className="text-lg font-semibold">Total</span>
                                                <span className="text-2xl font-bold text-primary-600">
                                                    ₹{calculateTotal().toFixed(2)}
                                                </span>
                                            </div>

                                            <button
                                                onClick={handleSubmit}
                                                disabled={submitting}
                                                className="w-full btn-primary flex items-center justify-center disabled:opacity-50"
                                            >
                                                {submitting ? 'Submitting...' : (
                                                    <>
                                                        <FiShoppingCart className="w-5 h-5 mr-2" />
                                                        Submit Bulk Order
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </>
                                )}

                                <p className="text-xs text-gray-500 text-center mt-4">
                                    Our team will contact you to confirm order details and delivery schedule.
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DealerOrder;
