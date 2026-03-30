/**
 * Home Page
 * Landing page with stunning hero section, featured products, testimonials and CTAs
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiTruck, FiShield, FiAward, FiUsers, FiStar, FiCheckCircle, FiPlay } from 'react-icons/fi';
import ProductCard from '../components/ProductCard';
import productService from '../services/productService';

const Home = () => {
    const [featuredProducts, setFeaturedProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const data = await productService.getProducts({ limit: 8 });
                setFeaturedProducts(data.products);
            } catch (error) {
                console.error('Error fetching products:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, []);

    const features = [
        {
            icon: FiShield,
            title: '100% Organic',
            description: 'Certified organic produce grown without harmful pesticides',
            color: 'from-green-400 to-emerald-500'
        },
        {
            icon: FiTruck,
            title: 'Same Day Delivery',
            description: 'Fresh from farm to your doorstep within hours',
            color: 'from-blue-400 to-cyan-500'
        },
        {
            icon: FiAward,
            title: 'Premium Quality',
            description: 'Hand-picked produce ensuring the finest quality',
            color: 'from-amber-400 to-orange-500'
        },
        {
            icon: FiUsers,
            title: 'Support Farmers',
            description: 'Every purchase empowers local farming families',
            color: 'from-purple-400 to-pink-500'
        }
    ];

    const categories = [
        { name: 'Fresh Onions', emoji: '🧅', count: '20+ Types', link: '/products?category=onion', bgColor: 'bg-amber-50', borderColor: 'border-amber-200' },
        { name: 'Vegetables', emoji: '🥬', count: '50+ Items', link: '/products?category=vegetable', bgColor: 'bg-green-50', borderColor: 'border-green-200' },
        { name: 'Fresh Fruits', emoji: '🍎', count: '30+ Varieties', link: '/products?category=fruit', bgColor: 'bg-red-50', borderColor: 'border-red-200' },
    ];

    const testimonials = [
        {
            name: 'Priya Sharma',
            role: 'Regular Customer',
            avatar: '👩‍💼',
            rating: 5,
            text: 'The quality of vegetables is amazing! Fresh and organic. My family loves the taste. Best decision to switch to Annapurna Greens.'
        },
        {
            name: 'Rajesh Patel',
            role: 'Restaurant Owner',
            avatar: '👨‍🍳',
            rating: 5,
            text: 'As a restaurant owner, quality matters. Annapurna Greens delivers consistent fresh produce every time. Highly recommended!'
        },
        {
            name: 'Sunita Devi',
            role: 'Health Enthusiast',
            avatar: '🧘‍♀️',
            rating: 5,
            text: 'Finally found a trusted source for organic vegetables. The onions are premium quality and the delivery is always on time.'
        }
    ];

    return (
        <div className="animate-fade-in">
            {/* Hero Section */}
            <section className="relative min-h-[95vh] flex items-center overflow-hidden">
                {/* Animated Background */}
                <div className="absolute inset-0 bg-gradient-to-br from-green-50 via-white to-amber-50">
                    <div className="absolute top-0 left-0 w-full h-full">
                        <div className="absolute top-20 right-20 w-96 h-96 bg-gradient-to-r from-green-200 to-emerald-300 rounded-full blur-3xl opacity-40 animate-pulse"></div>
                        <div className="absolute bottom-20 left-20 w-80 h-80 bg-gradient-to-r from-amber-200 to-orange-300 rounded-full blur-3xl opacity-40 animate-pulse" style={{ animationDelay: '1s' }}></div>
                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-green-100 to-teal-100 rounded-full blur-3xl opacity-30"></div>
                    </div>
                </div>

                <div className="container-custom py-16 relative z-10">
                    <div className="grid lg:grid-cols-2 gap-16 items-center">
                        {/* Text Content */}
                        <div className="text-center lg:text-left order-2 lg:order-1">
                            <div className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-green-100 to-emerald-100 rounded-full text-green-700 text-sm font-semibold mb-8 border border-green-200 shadow-sm">
                                <span className="flex h-2 w-2 relative">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-600"></span>
                                </span>
                                Farm Fresh • 100% Organic • Direct from Farmers
                            </div>

                            <h1 className="text-5xl md:text-6xl lg:text-7xl font-display font-bold text-gray-900 leading-[1.1] mb-8">
                                Nature's Best
                                <span className="block mt-2 bg-gradient-to-r from-green-600 via-emerald-500 to-teal-500 bg-clip-text text-transparent">
                                    Delivered Fresh
                                </span>
                            </h1>

                            <p className="text-xl text-gray-600 mb-10 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                                Premium quality onions, fresh organic vegetables & fruits.
                                Sourced directly from trusted farmers to your table.
                            </p>

                            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-12">
                                <Link
                                    to="/products"
                                    className="group px-8 py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold rounded-2xl hover:from-green-700 hover:to-emerald-700 transition-all duration-300 shadow-lg shadow-green-500/25 hover:shadow-xl hover:shadow-green-500/30 hover:-translate-y-0.5 inline-flex items-center justify-center"
                                >
                                    Shop Fresh Produce
                                    <FiArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                </Link>
                                <Link
                                    to="/about"
                                    className="px-8 py-4 bg-white text-gray-700 font-semibold rounded-2xl border-2 border-gray-200 hover:border-green-300 hover:bg-green-50 transition-all duration-300 inline-flex items-center justify-center"
                                >
                                    <FiPlay className="mr-2 w-5 h-5" />
                                    Watch Our Story
                                </Link>
                            </div>

                            {/* Trust Badges */}
                            <div className="flex flex-wrap items-center gap-6 justify-center lg:justify-start">
                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                    <FiCheckCircle className="w-5 h-5 text-green-500" />
                                    Free Delivery 500+
                                </div>
                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                    <FiCheckCircle className="w-5 h-5 text-green-500" />
                                    Same Day Shipping
                                </div>
                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                    <FiCheckCircle className="w-5 h-5 text-green-500" />
                                    100% Organic
                                </div>
                            </div>
                        </div>

                        {/* Hero Visual */}
                        <div className="relative order-1 lg:order-2">
                            <div className="relative">
                                {/* Main Image */}
                                <div className="relative rounded-[2rem] overflow-hidden shadow-2xl shadow-green-900/20">
                                    <img
                                        src="https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=700&h=800&fit=crop"
                                        alt="Fresh organic vegetables"
                                        className="w-full h-[500px] lg:h-[600px] object-cover"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent"></div>
                                </div>

                                {/* Floating Cards */}
                                <div className="absolute -top-6 -left-6 bg-white rounded-2xl shadow-xl p-4 animate-float border border-gray-100">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 bg-gradient-to-r from-amber-400 to-orange-500 rounded-xl flex items-center justify-center text-2xl">
                                            🧅
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900">Premium Onions</p>
                                            <p className="text-sm text-green-600 font-medium">₹40/kg</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="absolute -bottom-6 -right-6 bg-white rounded-2xl shadow-xl p-4 animate-float border border-gray-100" style={{ animationDelay: '1s' }}>
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-emerald-500 rounded-xl flex items-center justify-center text-2xl">
                                            🥬
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900">Fresh Veggies</p>
                                            <p className="text-sm text-green-600 font-medium">50+ Items</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="absolute top-1/2 -right-4 transform -translate-y-1/2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-2xl shadow-xl p-4 animate-float" style={{ animationDelay: '2s' }}>
                                    <div className="flex items-center gap-2">
                                        <FiStar className="w-5 h-5 text-yellow-300 fill-yellow-300" />
                                        <span className="font-bold">4.9</span>
                                        <span className="text-green-100 text-sm">Rating</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Stats Bar */}
                    <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6">
                        {[
                            { value: '10K+', label: 'Happy Customers', icon: '😊' },
                            { value: '500T+', label: 'Produce Delivered', icon: '📦' },
                            { value: '100+', label: 'Partner Farmers', icon: '👨‍🌾' },
                            { value: '24/7', label: 'Customer Support', icon: '💬' }
                        ].map((stat, index) => (
                            <div key={index} className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 text-center border border-gray-100 shadow-sm hover:shadow-md transition-all">
                                <div className="text-3xl mb-2">{stat.icon}</div>
                                <div className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">{stat.value}</div>
                                <div className="text-sm text-gray-500 mt-1">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Categories Section */}
            <section className="py-20 bg-white">
                <div className="container-custom">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl md:text-4xl font-display font-bold text-gray-900 mb-4">
                            Shop by Category
                        </h2>
                        <p className="text-gray-600 max-w-2xl mx-auto">
                            Explore our wide range of fresh, organic produce
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {categories.map((category, index) => (
                            <Link
                                key={index}
                                to={category.link}
                                className={`group relative ${category.bgColor} ${category.borderColor} border-2 rounded-3xl p-8 hover:shadow-xl transition-all duration-300 hover:-translate-y-2 overflow-hidden`}
                            >
                                <div className="absolute top-0 right-0 w-32 h-32 bg-white/50 rounded-full blur-2xl transform translate-x-10 -translate-y-10"></div>
                                <div className="relative">
                                    <div className="text-6xl mb-4 transform group-hover:scale-110 transition-transform duration-300">
                                        {category.emoji}
                                    </div>
                                    <h3 className="text-2xl font-bold text-gray-900 mb-2">{category.name}</h3>
                                    <p className="text-gray-600 mb-4">{category.count}</p>
                                    <span className="inline-flex items-center text-green-600 font-semibold group-hover:gap-3 gap-1 transition-all">
                                        Explore <FiArrowRight className="w-5 h-5" />
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-20 bg-gradient-to-b from-gray-50 to-white">
                <div className="container-custom">
                    <div className="text-center mb-16">
                        <span className="inline-block px-4 py-2 bg-green-100 text-green-700 rounded-full text-sm font-semibold mb-4">
                            Why Choose Us
                        </span>
                        <h2 className="text-3xl md:text-4xl font-display font-bold text-gray-900 mb-4">
                            The Annapurna Greens Difference
                        </h2>
                        <p className="text-gray-600 max-w-2xl mx-auto">
                            We're committed to bringing you the freshest, healthiest organic produce
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {features.map((feature, index) => (
                            <div
                                key={index}
                                className="group bg-white rounded-3xl p-8 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2 border border-gray-100"
                            >
                                <div className={`w-16 h-16 mb-6 bg-gradient-to-r ${feature.color} rounded-2xl flex items-center justify-center transform group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg`}>
                                    <feature.icon className="w-8 h-8 text-white" />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Featured Products */}
            <section className="py-20 bg-gradient-to-br from-green-50 via-white to-emerald-50">
                <div className="container-custom">
                    <div className="flex flex-col md:flex-row justify-between items-center mb-12">
                        <div>
                            <span className="inline-block px-4 py-2 bg-green-100 text-green-700 rounded-full text-sm font-semibold mb-4">
                                Fresh Arrivals
                            </span>
                            <h2 className="text-3xl md:text-4xl font-display font-bold text-gray-900 mb-2">
                                Fresh From The Farm
                            </h2>
                            <p className="text-gray-600">Hand-picked organic selection for you</p>
                        </div>
                        <Link
                            to="/products"
                            className="mt-6 md:mt-0 group px-6 py-3 bg-white border-2 border-green-200 rounded-xl font-semibold text-green-700 hover:bg-green-50 hover:border-green-300 transition-all flex items-center"
                        >
                            View All Products
                            <FiArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
                        </Link>
                    </div>

                    {loading ? (
                        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {[1, 2, 3, 4].map((n) => (
                                <div key={n} className="bg-white rounded-2xl shadow-lg p-4 animate-pulse">
                                    <div className="aspect-[4/3] bg-gray-200 rounded-xl mb-4"></div>
                                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {featuredProducts.slice(0, 8).map((product) => (
                                <ProductCard key={product._id} product={product} />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Testimonials */}
            <section className="py-20 bg-white">
                <div className="container-custom">
                    <div className="text-center mb-16">
                        <span className="inline-block px-4 py-2 bg-amber-100 text-amber-700 rounded-full text-sm font-semibold mb-4">
                            Customer Love
                        </span>
                        <h2 className="text-3xl md:text-4xl font-display font-bold text-gray-900 mb-4">
                            What Our Customers Say
                        </h2>
                        <p className="text-gray-600 max-w-2xl mx-auto">
                            Join thousands of happy customers enjoying fresh organic produce
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {testimonials.map((testimonial, index) => (
                            <div
                                key={index}
                                className="bg-gradient-to-br from-gray-50 to-white rounded-3xl p-8 border border-gray-100 hover:shadow-xl transition-all duration-300"
                            >
                                <div className="flex items-center gap-1 mb-4">
                                    {[...Array(testimonial.rating)].map((_, i) => (
                                        <FiStar key={i} className="w-5 h-5 text-amber-400 fill-amber-400" />
                                    ))}
                                </div>
                                <p className="text-gray-700 leading-relaxed mb-6">"{testimonial.text}"</p>
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-gradient-to-r from-green-100 to-emerald-100 rounded-full flex items-center justify-center text-2xl">
                                        {testimonial.avatar}
                                    </div>
                                    <div>
                                        <p className="font-bold text-gray-900">{testimonial.name}</p>
                                        <p className="text-sm text-gray-500">{testimonial.role}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-24 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600"></div>
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-0 left-0 w-full h-full" style={{
                        backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.4\'%3E%3Ccircle cx=\'30\' cy=\'30\' r=\'4\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")'
                    }}></div>
                </div>

                <div className="container-custom relative z-10 text-center text-white">
                    <div className="max-w-3xl mx-auto">
                        <h2 className="text-4xl md:text-5xl font-display font-bold mb-6">
                            Ready to Taste the Freshness?
                        </h2>
                        <p className="text-xl text-green-100 mb-10 leading-relaxed">
                            Join thousands of happy customers who have made the switch to organic.
                            Start your healthy journey today!
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Link
                                to="/products"
                                className="group px-10 py-5 bg-white text-green-700 font-bold rounded-2xl hover:bg-green-50 transition-all duration-300 shadow-xl hover:shadow-2xl hover:-translate-y-1 inline-flex items-center justify-center"
                            >
                                Start Shopping Now
                                <FiArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </Link>
                            <Link
                                to="/register"
                                className="px-10 py-5 bg-green-500/20 text-white font-bold rounded-2xl border-2 border-white/30 hover:bg-green-500/30 transition-all duration-300 hover:-translate-y-1"
                            >
                                Become a Partner Farmer
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Newsletter Section */}
            <section className="py-20 bg-gradient-to-br from-amber-50 to-orange-50">
                <div className="container-custom">
                    <div className="max-w-3xl mx-auto text-center">
                        <div className="text-5xl mb-6">📬</div>
                        <h3 className="text-3xl font-display font-bold text-gray-900 mb-4">
                            Get Fresh Updates
                        </h3>
                        <p className="text-gray-600 mb-8 text-lg">
                            Subscribe to receive updates on seasonal produce, exclusive offers, and farming tips.
                        </p>
                        <form className="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto">
                            <input
                                type="email"
                                placeholder="Enter your email address"
                                className="flex-1 px-6 py-4 bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-400 focus:ring-4 focus:ring-green-100 transition-all"
                            />
                            <button
                                type="submit"
                                className="px-8 py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all shadow-lg shadow-green-500/25 whitespace-nowrap"
                            >
                                Subscribe
                            </button>
                        </form>
                        <p className="text-sm text-gray-500 mt-4">
                            No spam, unsubscribe anytime. We respect your privacy.
                        </p>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
