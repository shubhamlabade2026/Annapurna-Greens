/**
 * Footer Component
 * Site footer with company info, links, and contact details
 */

import { Link } from 'react-router-dom';
import { FiFacebook, FiInstagram, FiTwitter, FiMail, FiPhone, FiMapPin } from 'react-icons/fi';

const Footer = () => {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="bg-gray-900 text-white">
            {/* Main Footer */}
            <div className="container-custom py-16">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
                    {/* Company Info */}
                    <div>
                        <div className="mb-6">
                            <img
                                src="/logo.png"
                                alt="Annapurna Greens"
                                className="h-20 w-auto"
                            />
                        </div>
                        <p className="text-gray-400 text-sm leading-relaxed mb-6">
                            Bringing farm-fresh organic produce directly from our farm and partner farmers to your doorstep.
                            Quality you can trust, freshness you can taste.
                        </p>
                        <div className="flex space-x-4">
                            <a href="#" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-primary-600 transition-colors">
                                <FiFacebook className="w-5 h-5" />
                            </a>
                            <a href="#" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-primary-600 transition-colors">
                                <FiInstagram className="w-5 h-5" />
                            </a>
                            <a href="#" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-primary-600 transition-colors">
                                <FiTwitter className="w-5 h-5" />
                            </a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 className="text-lg font-semibold mb-6">Quick Links</h4>
                        <ul className="space-y-3">
                            <li>
                                <Link to="/products" className="text-gray-400 hover:text-primary-400 transition-colors text-sm">
                                    Our Products
                                </Link>
                            </li>
                            <li>
                                <Link to="/farmers" className="text-gray-400 hover:text-primary-400 transition-colors text-sm">
                                    Farmer Network
                                </Link>
                            </li>
                            <li>
                                <Link to="/about" className="text-gray-400 hover:text-primary-400 transition-colors text-sm">
                                    About Us
                                </Link>
                            </li>
                            <li>
                                <Link to="/contact" className="text-gray-400 hover:text-primary-400 transition-colors text-sm">
                                    Contact Us
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Categories */}
                    <div>
                        <h4 className="text-lg font-semibold mb-6">Categories</h4>
                        <ul className="space-y-3">
                            <li>
                                <Link to="/products?category=onion" className="text-gray-400 hover:text-primary-400 transition-colors text-sm">
                                    🧅 Premium Onions
                                </Link>
                            </li>
                            <li>
                                <Link to="/products?category=vegetable" className="text-gray-400 hover:text-primary-400 transition-colors text-sm">
                                    Organic Vegetables
                                </Link>
                            </li>
                            <li>
                                <Link to="/products?category=fruit" className="text-gray-400 hover:text-primary-400 transition-colors text-sm">
                                    Fresh Fruits
                                </Link>
                            </li>
                            <li>
                                <Link to="/dealer-order" className="text-gray-400 hover:text-primary-400 transition-colors text-sm">
                                    Bulk Orders
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Contact Info */}
                    <div>
                        <h4 className="text-lg font-semibold mb-6">Contact Us</h4>
                        <ul className="space-y-4">
                            <li className="flex items-start space-x-3">
                                <FiMapPin className="w-5 h-5 text-primary-400 mt-0.5 flex-shrink-0" />
                                <span className="text-gray-400 text-sm">
                                    Green Valley Farm, Village Road,<br />
                                    Near Nature Reserve, Maharashtra 411001
                                </span>
                            </li>
                            <li className="flex items-center space-x-3">
                                <FiPhone className="w-5 h-5 text-primary-400 flex-shrink-0" />
                                <a href="tel:+919876543210" className="text-gray-400 hover:text-primary-400 transition-colors text-sm">
                                    +91 98765 43210
                                </a>
                            </li>
                            <li className="flex items-center space-x-3">
                                <FiMail className="w-5 h-5 text-primary-400 flex-shrink-0" />
                                <a href="mailto:info@annapurnagreens.com" className="text-gray-400 hover:text-primary-400 transition-colors text-sm">
                                    info@annapurnagreens.com
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* Bottom Bar */}
            <div className="border-t border-gray-800">
                <div className="container-custom py-6">
                    <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
                        <p className="text-gray-500 text-sm">
                            © {currentYear} Annapurna Greens. All rights reserved.
                        </p>
                        <div className="flex space-x-6">
                            <a href="#" className="text-gray-500 hover:text-gray-400 text-sm">Privacy Policy</a>
                            <a href="#" className="text-gray-500 hover:text-gray-400 text-sm">Terms of Service</a>
                            <a href="#" className="text-gray-500 hover:text-gray-400 text-sm">Refund Policy</a>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
