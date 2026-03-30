/**
 * Admin - Approve Farmers Page
 */

import { useState, useEffect } from 'react';
import { FiCheck, FiX, FiMapPin } from 'react-icons/fi';
import userService from '../../services/userService';
import Loading from '../../components/Loading';
import toast from 'react-hot-toast';

const ApproveFarmers = () => {
    const [farmers, setFarmers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPendingFarmers();
    }, []);

    const fetchPendingFarmers = async () => {
        try {
            const data = await userService.getPendingFarmers();
            setFarmers(data.farmers);
        } catch (error) {
            console.error('Error fetching farmers:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (farmerId) => {
        try {
            await userService.approveFarmer(farmerId);
            toast.success('Farmer approved successfully!');
            fetchPendingFarmers();
        } catch (error) {
            toast.error('Failed to approve farmer');
        }
    };

    const handleReject = async (farmerId) => {
        if (!confirm('Are you sure you want to reject this farmer application?')) return;

        try {
            await userService.rejectFarmer(farmerId);
            toast.success('Farmer application rejected');
            fetchPendingFarmers();
        } catch (error) {
            toast.error('Failed to reject farmer');
        }
    };

    if (loading) return <Loading />;

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Approve Farmers</h1>
            <p className="text-gray-600 mb-8">Review and approve pending farmer applications</p>

            {farmers.length === 0 ? (
                <div className="bg-white rounded-xl shadow-md p-12 text-center">
                    <div className="text-5xl mb-4">✅</div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">All caught up!</h3>
                    <p className="text-gray-500">No pending farmer applications</p>
                </div>
            ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {farmers.map((farmer) => (
                        <div key={farmer._id} className="bg-white rounded-xl shadow-md overflow-hidden">
                            <div className="h-24 bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center">
                                <span className="text-5xl">👨‍🌾</span>
                            </div>

                            <div className="p-6">
                                <h3 className="text-lg font-semibold text-gray-900">{farmer.name}</h3>
                                <p className="text-sm text-gray-500 mb-4">{farmer.email}</p>

                                {farmer.farmDetails && (
                                    <div className="space-y-2 mb-6">
                                        {farmer.farmDetails.farmName && (
                                            <p className="text-sm">
                                                <span className="font-medium">Farm:</span> {farmer.farmDetails.farmName}
                                            </p>
                                        )}
                                        {farmer.farmDetails.farmLocation && (
                                            <p className="text-sm flex items-center">
                                                <FiMapPin className="w-4 h-4 mr-1 text-gray-400" />
                                                {farmer.farmDetails.farmLocation}
                                            </p>
                                        )}
                                        {farmer.farmDetails.farmSize && (
                                            <p className="text-sm">
                                                <span className="font-medium">Size:</span> {farmer.farmDetails.farmSize}
                                            </p>
                                        )}
                                    </div>
                                )}

                                <p className="text-xs text-gray-400 mb-4">
                                    Applied: {new Date(farmer.createdAt).toLocaleDateString()}
                                </p>

                                <div className="flex gap-3">
                                    <button
                                        onClick={() => handleApprove(farmer._id)}
                                        className="flex-1 py-2 bg-green-600 text-white rounded-lg flex items-center justify-center gap-2 hover:bg-green-700 transition-colors"
                                    >
                                        <FiCheck className="w-4 h-4" />
                                        Approve
                                    </button>
                                    <button
                                        onClick={() => handleReject(farmer._id)}
                                        className="flex-1 py-2 border border-red-500 text-red-500 rounded-lg flex items-center justify-center gap-2 hover:bg-red-50 transition-colors"
                                    >
                                        <FiX className="w-4 h-4" />
                                        Reject
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ApproveFarmers;
