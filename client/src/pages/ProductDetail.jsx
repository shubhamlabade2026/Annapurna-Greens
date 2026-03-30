/**
 * Product Detail Page
 * Single product view with add to cart
 */

import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { FiMinus, FiPlus, FiShoppingCart, FiArrowLeft, FiCheck } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import Loading from '../components/Loading';
import productService from '../services/productService';
import toast from 'react-hot-toast';

const ProductDetail = () => {
    const { id } = useParams();
    const { addToCart } = useCart();
    const { isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);

    useEffect(() => {
        fetchProduct();
    }, [id]);

    const fetchProduct = async () => {
        try {
            const data = await productService.getProduct(id);
            setProduct(data.product);
        } catch (error) {
            console.error('Error fetching product:', error);
            toast.error('Failed to load product');
        } finally {
            setLoading(false);
        }
    };

    const handleAddToCart = () => {
        if (!isAuthenticated) {
            toast.error('Please login first to add items to cart');
            navigate('/login');
            return;
        }
        addToCart(product._id, quantity);
    };

    const incrementQuantity = () => {
        if (quantity < product.stock) {
            setQuantity(q => q + 1);
        }
    };

    const decrementQuantity = () => {
        if (quantity > 1) {
            setQuantity(q => q - 1);
        }
    };

    if (loading) return <Loading />;

    if (!product) {
        return (
            <div className="container-custom py-16 text-center">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">Product not found</h2>
                <Link to="/products" className="btn-primary">
                    Back to Products
                </Link>
            </div>
        );
    }

    // Get image URL - support both local uploads and external URLs
    const getImageUrl = () => {
        if (!product.image || product.image === 'default-product.jpg') {
            return `https://placehold.co/600x500/22c55e/white?text=${encodeURIComponent(product.name)}`;
        }
        if (product.image.startsWith('http://') || product.image.startsWith('https://')) {
            return product.image;
        }
        return `http://localhost:5000/uploads/${product.image}`;
    };

    const imageUrl = getImageUrl();

    return (
        <div className="min-h-screen gradient-bg py-8">
            <div className="container-custom">
                {/* Back Button */}
                <Link to="/products" className="inline-flex items-center text-gray-600 hover:text-primary-600 mb-8">
                    <FiArrowLeft className="w-5 h-5 mr-2" />
                    Back to Products
                </Link>

                <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
                    <div className="grid lg:grid-cols-2">
                        {/* Product Image */}
                        <div className="relative aspect-square lg:aspect-auto">
                            <img
                                src={imageUrl}
                                alt={product.name}
                                className="w-full h-full object-cover"
                            />
                            {product.isOrganic && (
                                <div className="absolute top-6 left-6 badge badge-organic text-base px-4 py-2">
                                    🌿 Certified Organic
                                </div>
                            )}
                        </div>

                        {/* Product Info */}
                        <div className="p-8 lg:p-12 flex flex-col">
                            <div className="flex-1">
                                <span className="inline-block px-3 py-1 bg-primary-100 text-primary-700 text-sm font-medium rounded-full capitalize mb-4">
                                    {product.category}
                                </span>

                                <h1 className="text-3xl lg:text-4xl font-display font-bold text-gray-900 mb-4">
                                    {product.name}
                                </h1>

                                <div className="flex items-baseline gap-2 mb-6">
                                    <span className="text-4xl font-bold text-primary-600">₹{product.price}</span>
                                    <span className="text-gray-500">per {product.unit}</span>
                                </div>

                                <p className="text-gray-600 leading-relaxed mb-8">
                                    {product.description}
                                </p>

                                {/* Features */}
                                <div className="grid grid-cols-2 gap-4 mb-8">
                                    <div className="flex items-center gap-2 text-sm text-gray-600">
                                        <FiCheck className="w-5 h-5 text-primary-600" />
                                        <span>100% Organic</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-gray-600">
                                        <FiCheck className="w-5 h-5 text-primary-600" />
                                        <span>Farm Fresh</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-gray-600">
                                        <FiCheck className="w-5 h-5 text-primary-600" />
                                        <span>No Pesticides</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-gray-600">
                                        <FiCheck className="w-5 h-5 text-primary-600" />
                                        <span>Hand Picked</span>
                                    </div>
                                </div>

                                {/* Stock Status */}
                                <div className="mb-8">
                                    {product.stock > 0 ? (
                                        <span className="text-green-600 font-medium">
                                            ✓ In Stock ({product.stock} {product.unit} available)
                                        </span>
                                    ) : (
                                        <span className="text-red-600 font-medium">
                                            ✕ Out of Stock
                                        </span>
                                    )}
                                </div>

                                {/* Farmer Info */}
                                {product.farmer && (
                                    <div className="p-4 bg-earth-50 rounded-xl mb-8">
                                        <p className="text-sm text-gray-500 mb-1">Grown by</p>
                                        <p className="font-semibold text-gray-900">
                                            {product.farmer.farmDetails?.farmName || product.farmer.name}
                                        </p>
                                        {product.farmer.farmDetails?.farmLocation && (
                                            <p className="text-sm text-gray-500">
                                                📍 {product.farmer.farmDetails.farmLocation}
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Add to Cart */}
                            {product.stock > 0 && (
                                <div className="flex flex-col sm:flex-row gap-4">
                                    {/* Quantity Selector */}
                                    <div className="flex items-center border border-gray-300 rounded-lg">
                                        <button
                                            onClick={decrementQuantity}
                                            disabled={quantity <= 1}
                                            className="px-4 py-3 text-gray-600 hover:text-primary-600 disabled:opacity-50"
                                        >
                                            <FiMinus className="w-5 h-5" />
                                        </button>
                                        <span className="px-6 py-3 font-semibold text-gray-900 min-w-[60px] text-center">
                                            {quantity}
                                        </span>
                                        <button
                                            onClick={incrementQuantity}
                                            disabled={quantity >= product.stock}
                                            className="px-4 py-3 text-gray-600 hover:text-primary-600 disabled:opacity-50"
                                        >
                                            <FiPlus className="w-5 h-5" />
                                        </button>
                                    </div>

                                    {/* Add to Cart Button */}
                                    <button
                                        onClick={handleAddToCart}
                                        className="flex-1 btn-primary flex items-center justify-center gap-2"
                                    >
                                        <FiShoppingCart className="w-5 h-5" />
                                        Add to Cart - ₹{(product.price * quantity).toFixed(2)}
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetail;
