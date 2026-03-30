/**
 * Cart Context
 * Manages shopping cart state and operations
 * Supports both API-based cart (when authenticated) and localStorage cart (demo mode)
 */

import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import productService from '../services/productService';

const CartContext = createContext(null);

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};

export const CartProvider = ({ children }) => {
    const { isAuthenticated, user } = useAuth();
    const [cart, setCart] = useState({ items: [], total: 0 });
    const [loading, setLoading] = useState(false);
    const [isDemoMode, setIsDemoMode] = useState(false);

    // Load cart on mount and when auth changes
    useEffect(() => {
        loadCart();
    }, [isAuthenticated]);

    // Load cart from localStorage or API
    const loadCart = async () => {
        // Always load from localStorage first (demo mode)
        const localCart = localStorage.getItem('demoCart');
        if (localCart) {
            try {
                const parsed = JSON.parse(localCart);
                setCart(parsed);
                setIsDemoMode(true);
            } catch (e) {
                localStorage.removeItem('demoCart');
            }
        }

        // Try API if authenticated
        if (isAuthenticated && !localStorage.getItem('demoUser')) {
            try {
                setLoading(true);
                const response = await api.get('/cart');
                setCart(response.data.cart);
                setIsDemoMode(false);
            } catch (error) {
                console.log('Using demo cart - API unavailable');
                setIsDemoMode(true);
            } finally {
                setLoading(false);
            }
        }
    };

    // Save cart to localStorage
    const saveLocalCart = (cartData) => {
        localStorage.setItem('demoCart', JSON.stringify(cartData));
    };

    // Add item to cart
    const addToCart = async (productId, quantity = 1) => {
        try {
            // Try API first if not in demo mode
            if (isAuthenticated && !isDemoMode && !localStorage.getItem('demoUser')) {
                try {
                    const response = await api.post('/cart/add', { productId, quantity });
                    setCart(response.data.cart);
                    toast.success('Added to cart!');
                    return;
                } catch (apiError) {
                    console.log('API failed, using demo cart');
                    setIsDemoMode(true);
                }
            }

            // Demo mode - use localStorage
            // Fetch product details
            let product;
            try {
                const data = await productService.getProduct(productId);
                product = data.product;
            } catch (err) {
                toast.error('Product not found');
                return;
            }

            // Update cart
            const existingItemIndex = cart.items.findIndex(
                item => (item.product?._id || item.product) === productId
            );

            let newItems;
            if (existingItemIndex >= 0) {
                // Update quantity
                newItems = cart.items.map((item, index) => {
                    if (index === existingItemIndex) {
                        return { ...item, quantity: item.quantity + quantity };
                    }
                    return item;
                });
            } else {
                // Add new item
                newItems = [...cart.items, { product, quantity }];
            }

            const newTotal = newItems.reduce((sum, item) => {
                const price = item.product?.price || 0;
                return sum + (price * item.quantity);
            }, 0);

            const newCart = { items: newItems, total: newTotal };
            setCart(newCart);
            saveLocalCart(newCart);
            toast.success('Added to cart!');

        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to add to cart');
        }
    };

    // Update item quantity
    const updateQuantity = async (productId, quantity) => {
        try {
            if (!isDemoMode && isAuthenticated && !localStorage.getItem('demoUser')) {
                try {
                    const response = await api.put('/cart/update', { productId, quantity });
                    setCart(response.data.cart);
                    return;
                } catch (apiError) {
                    setIsDemoMode(true);
                }
            }

            // Demo mode
            if (quantity <= 0) {
                removeFromCart(productId);
                return;
            }

            const newItems = cart.items.map(item => {
                if ((item.product?._id || item.product) === productId) {
                    return { ...item, quantity };
                }
                return item;
            });

            const newTotal = newItems.reduce((sum, item) => {
                const price = item.product?.price || 0;
                return sum + (price * item.quantity);
            }, 0);

            const newCart = { items: newItems, total: newTotal };
            setCart(newCart);
            saveLocalCart(newCart);

        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update cart');
        }
    };

    // Remove item from cart
    const removeFromCart = async (productId) => {
        try {
            if (!isDemoMode && isAuthenticated && !localStorage.getItem('demoUser')) {
                try {
                    const response = await api.delete(`/cart/remove/${productId}`);
                    setCart(response.data.cart);
                    toast.success('Removed from cart');
                    return;
                } catch (apiError) {
                    setIsDemoMode(true);
                }
            }

            // Demo mode
            const newItems = cart.items.filter(item =>
                (item.product?._id || item.product) !== productId
            );

            const newTotal = newItems.reduce((sum, item) => {
                const price = item.product?.price || 0;
                return sum + (price * item.quantity);
            }, 0);

            const newCart = { items: newItems, total: newTotal };
            setCart(newCart);
            saveLocalCart(newCart);
            toast.success('Removed from cart');

        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to remove from cart');
        }
    };

    // Clear cart
    const clearCart = async () => {
        try {
            if (!isDemoMode && isAuthenticated && !localStorage.getItem('demoUser')) {
                try {
                    await api.delete('/cart/clear');
                    setCart({ items: [], total: 0 });
                    return;
                } catch (apiError) {
                    setIsDemoMode(true);
                }
            }

            // Demo mode
            const emptyCart = { items: [], total: 0 };
            setCart(emptyCart);
            saveLocalCart(emptyCart);

        } catch (error) {
            toast.error('Failed to clear cart');
        }
    };

    // Calculate cart total
    const getCartTotal = () => {
        return cart.items.reduce((total, item) => {
            return total + (item.product?.price || 0) * item.quantity;
        }, 0);
    };

    // Get cart item count
    const getItemCount = () => {
        return cart.items.reduce((count, item) => count + item.quantity, 0);
    };

    const value = {
        cart,
        loading,
        isDemoMode,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        fetchCart: loadCart,
        getCartTotal,
        getItemCount,
        itemCount: getItemCount()
    };

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
};

export default CartContext;
