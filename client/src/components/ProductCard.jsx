/**
 * ProductCard Component
 * Displays product information with add to cart functionality
 */

import { Link, useNavigate } from 'react-router-dom';
import { FiShoppingCart, FiHeart } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const ProductCard = ({ product }) => {
    const { addToCart } = useCart();
    const { isAuthenticated } = useAuth();
    const navigate = useNavigate();

    const handleAddToCart = (e) => {
        e.preventDefault();
        if (!isAuthenticated) {
            toast.error('Please login first to add items to cart');
            navigate('/login');
            return;
        }
        addToCart(product._id, 1);
    };

    // Get image URL - support both local uploads and external URLs
    const getImageUrl = () => {
        if (!product.image || product.image === 'default-product.jpg') {
            return `https://placehold.co/400x300/22c55e/white?text=${encodeURIComponent(product.name)}`;
        }
        // Check if it's an external URL
        if (product.image.startsWith('http://') || product.image.startsWith('https://')) {
            return product.image;
        }
        // Local upload
        return `http://localhost:5000/uploads/${product.image}`;
    };

    const imageUrl = getImageUrl();

    return (
        <Link to={`/products/${product._id}`} className="card card-hover group">
            {/* Image Container */}
            <div className="relative overflow-hidden aspect-[4/3]">
                <img
                    src={imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />

                {/* Badges */}
                <div className="absolute top-3 left-3 flex flex-col gap-2">
                    {product.isOrganic && (
                        <span className="badge badge-organic">
                            🌿 Organic
                        </span>
                    )}
                    {product.stock <= 5 && product.stock > 0 && (
                        <span className="badge bg-amber-100 text-amber-800">
                            Only {product.stock} left
                        </span>
                    )}
                    {product.stock === 0 && (
                        <span className="badge bg-red-100 text-red-800">
                            Out of Stock
                        </span>
                    )}
                </div>

                {/* Quick Actions */}
                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <button
                        className="w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center text-gray-600 hover:text-red-500 transition-colors"
                        onClick={(e) => e.preventDefault()}
                    >
                        <FiHeart className="w-5 h-5" />
                    </button>
                </div>

                {/* Add to Cart Overlay */}
                {product.stock > 0 && (
                    <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <button
                            onClick={handleAddToCart}
                            className="w-full py-2.5 bg-white text-primary-600 font-semibold rounded-lg flex items-center justify-center space-x-2 hover:bg-primary-50 transition-colors"
                        >
                            <FiShoppingCart className="w-5 h-5" />
                            <span>Add to Cart</span>
                        </button>
                    </div>
                )}
            </div>

            {/* Content */}
            <div className="p-5">
                <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors line-clamp-1">
                        {product.name}
                    </h3>
                    <span className="text-xs text-gray-500 capitalize px-2 py-1 bg-gray-100 rounded-full whitespace-nowrap">
                        {product.category === 'onion' ? '🧅' : product.category === 'fruit' ? '🍎' : '🥬'} {product.category}
                    </span>
                </div>

                <p className="text-sm text-gray-500 line-clamp-2 mb-4">
                    {product.description}
                </p>

                <div className="flex items-end justify-between">
                    <div>
                        <span className="text-2xl font-bold text-primary-600">₹{product.price}</span>
                        <span className="text-sm text-gray-500">/{product.unit}</span>
                    </div>

                    {product.farmer && (
                        <span className="text-xs text-gray-400">
                            by {product.farmer.farmDetails?.farmName || product.farmer.name}
                        </span>
                    )}
                </div>
            </div>
        </Link>
    );
};

export default ProductCard;
