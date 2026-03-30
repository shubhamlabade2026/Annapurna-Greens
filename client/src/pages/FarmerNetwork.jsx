/**
 * Farmer Network Page
 * Showcase of partner farmers
 */

import { useState, useEffect } from 'react';
import { FiMapPin, FiAward } from 'react-icons/fi';
import userService from '../services/userService';
import Loading from '../components/Loading';

const FarmerNetwork = () => {
    const [farmers, setFarmers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchFarmers();
    }, []);

    const fetchFarmers = async () => {
        try {
            const data = await userService.getApprovedFarmers();
            setFarmers(data.farmers);
        } catch (error) {
            console.error('Error fetching farmers:', error);
        } finally {
            setLoading(false);
        }
    };

    // Sample farmers for demo (when no data from API)
    const sampleFarmers = [
        {
            _id: '1',
            name: 'Ramesh Patel',
            farmDetails: {
                farmName: 'Green Valley Organic Farm',
                farmLocation: 'Nashik, Maharashtra',
                farmSize: '25 Acres',
                crops: ['Grapes', 'Pomegranate', 'Onions']
            }
        },
        {
            _id: '2',
            name: 'Sunita Devi',
            farmDetails: {
                farmName: 'Sunshine Farms',
                farmLocation: 'Pune, Maharashtra',
                farmSize: '15 Acres',
                crops: ['Tomatoes', 'Spinach', 'Carrots']
            }
        },
        {
            _id: '3',
            name: 'Krishna Reddy',
            farmDetails: {
                farmName: 'Nature\'s Bounty',
                farmLocation: 'Hyderabad, Telangana',
                farmSize: '30 Acres',
                crops: ['Mangoes', 'Bananas', 'Papaya']
            }
        },
        {
            _id: '4',
            name: 'Lakshmi Narayanan',
            farmDetails: {
                farmName: 'Fresh Fields Farm',
                farmLocation: 'Coimbatore, Tamil Nadu',
                farmSize: '20 Acres',
                crops: ['Coconuts', 'Curry Leaves', 'Drumsticks']
            }
        }
    ];

    const displayFarmers = farmers.length > 0 ? farmers : sampleFarmers;

    return (
        <div className="min-h-screen">
            {/* Hero Section */}
            <section className="bg-gradient-to-br from-primary-700 to-primary-900 text-white py-20">
                <div className="container-custom text-center">
                    <h1 className="text-4xl md:text-5xl font-display font-bold mb-6">
                        Our Farmer Network
                    </h1>
                    <p className="text-xl text-primary-100 max-w-2xl mx-auto">
                        Meet the dedicated farmers who grow fresh, organic produce for your table.
                        Every purchase supports their sustainable farming practices.
                    </p>
                </div>
            </section>

            {/* Stats */}
            <section className="py-12 bg-white border-b">
                <div className="container-custom">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                        <div>
                            <div className="text-4xl font-bold text-primary-600 mb-2">50+</div>
                            <div className="text-gray-600">Partner Farmers</div>
                        </div>
                        <div>
                            <div className="text-4xl font-bold text-primary-600 mb-2">500+</div>
                            <div className="text-gray-600">Acres of Organic Land</div>
                        </div>
                        <div>
                            <div className="text-4xl font-bold text-primary-600 mb-2">10+</div>
                            <div className="text-gray-600">States Covered</div>
                        </div>
                        <div>
                            <div className="text-4xl font-bold text-primary-600 mb-2">100%</div>
                            <div className="text-gray-600">Organic Certified</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Farmers Grid */}
            <section className="py-16 gradient-bg">
                <div className="container-custom">
                    <div className="text-center mb-12">
                        <h2 className="section-title">Meet Our Farmers</h2>
                        <p className="section-subtitle">
                            These incredible farmers are the heart of Annapurna Greens
                        </p>
                    </div>

                    {loading ? (
                        <Loading />
                    ) : (
                        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                            {displayFarmers.map((farmer, index) => (
                                <div key={farmer._id} className="card overflow-hidden group">
                                    <div className="h-48 bg-gradient-to-br from-primary-400 to-primary-600 relative">
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center text-4xl shadow-lg">
                                                👨‍🌾
                                            </div>
                                        </div>
                                        <div className="absolute top-4 right-4">
                                            <span className="badge bg-white/90 text-primary-700">
                                                <FiAward className="w-4 h-4 mr-1" />
                                                Verified
                                            </span>
                                        </div>
                                    </div>

                                    <div className="p-6">
                                        <h3 className="text-lg font-semibold text-gray-900 mb-1">
                                            {farmer.farmDetails?.farmName || 'Organic Farm'}
                                        </h3>
                                        <p className="text-sm text-gray-500 mb-3">{farmer.name}</p>

                                        {farmer.farmDetails?.farmLocation && (
                                            <div className="flex items-center text-sm text-gray-600 mb-4">
                                                <FiMapPin className="w-4 h-4 mr-2 text-primary-600" />
                                                {farmer.farmDetails.farmLocation}
                                            </div>
                                        )}

                                        {farmer.farmDetails?.crops && (
                                            <div className="flex flex-wrap gap-2">
                                                {farmer.farmDetails.crops.slice(0, 3).map((crop, i) => (
                                                    <span key={i} className="px-2 py-1 bg-primary-50 text-primary-700 text-xs rounded-full">
                                                        {crop}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Join CTA */}
            <section className="py-16 bg-earth-100">
                <div className="container-custom text-center">
                    <h2 className="text-3xl font-display font-bold text-gray-900 mb-4">
                        Are You an Organic Farmer?
                    </h2>
                    <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
                        Join our network and reach thousands of customers who appreciate fresh,
                        organic produce. We provide fair prices and reliable market access.
                    </p>
                    <a href="/register" className="btn-primary inline-flex items-center">
                        Join as Partner Farmer
                    </a>
                </div>
            </section>
        </div>
    );
};

export default FarmerNetwork;
