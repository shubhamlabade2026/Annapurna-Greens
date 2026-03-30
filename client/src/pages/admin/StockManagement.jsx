/**
 * Admin - Stock Management Page
 */

import { useState, useEffect } from 'react';
import { FiAlertTriangle, FiPackage } from 'react-icons/fi';
import productService from '../../services/productService';
import Loading from '../../components/Loading';
import toast from 'react-hot-toast';

const StockManagement = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState(null);
    const [newStock, setNewStock] = useState('');

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const data = await productService.getProducts({ limit: 100 });
            // Sort by stock (low to high)
            const sorted = data.products.sort((a, b) => a.stock - b.stock);
            setProducts(sorted);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStock = async (productId) => {
        try {
            await productService.updateStock(productId, parseInt(newStock));
            toast.success('Stock updated');
            setEditingId(null);
            setNewStock('');
            fetchProducts();
        } catch (error) {
            toast.error('Failed to update stock');
        }
    };

    const lowStockProducts = products.filter(p => p.stock <= 10);
    const outOfStockProducts = products.filter(p => p.stock === 0);

    if (loading) return <Loading />;

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Stock Management</h1>

            {/* Alerts */}
            <div className="grid md:grid-cols-2 gap-6 mb-8">
                <div className="bg-red-50 border border-red-200 rounded-xl p-6">
                    <div className="flex items-center gap-3 mb-2">
                        <FiAlertTriangle className="w-6 h-6 text-red-500" />
                        <h3 className="font-semibold text-red-800">Out of Stock</h3>
                    </div>
                    <p className="text-3xl font-bold text-red-600">{outOfStockProducts.length}</p>
                    <p className="text-sm text-red-600">products need restocking</p>
                </div>
                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
                    <div className="flex items-center gap-3 mb-2">
                        <FiPackage className="w-6 h-6 text-yellow-600" />
                        <h3 className="font-semibold text-yellow-800">Low Stock</h3>
                    </div>
                    <p className="text-3xl font-bold text-yellow-600">{lowStockProducts.length}</p>
                    <p className="text-sm text-yellow-600">products running low (≤10)</p>
                </div>
            </div>

            {/* Stock Table */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <div className="p-4 bg-gray-50 border-b">
                    <h2 className="font-semibold">All Products Stock</h2>
                </div>
                <table className="w-full">
                    <thead className="bg-gray-50 border-b">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Current Stock</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Update Stock</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {products.map((product) => (
                            <tr key={product._id} className={`hover:bg-gray-50 ${product.stock === 0 ? 'bg-red-50' : product.stock <= 10 ? 'bg-yellow-50' : ''}`}>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <span className="text-2xl">{product.category === 'fruit' ? '🍎' : '🥬'}</span>
                                        <span className="font-medium">{product.name}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 capitalize">{product.category}</td>
                                <td className="px-6 py-4 font-semibold">{product.stock} {product.unit}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded-full text-xs ${product.stock === 0 ? 'bg-red-100 text-red-800' :
                                            product.stock <= 10 ? 'bg-yellow-100 text-yellow-800' :
                                                'bg-green-100 text-green-800'
                                        }`}>
                                        {product.stock === 0 ? 'Out of Stock' : product.stock <= 10 ? 'Low Stock' : 'In Stock'}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    {editingId === product._id ? (
                                        <div className="flex gap-2">
                                            <input
                                                type="number"
                                                value={newStock}
                                                onChange={(e) => setNewStock(e.target.value)}
                                                className="w-20 px-2 py-1 border rounded"
                                                min="0"
                                            />
                                            <button
                                                onClick={() => handleUpdateStock(product._id)}
                                                className="px-3 py-1 bg-primary-600 text-white rounded text-sm"
                                            >
                                                Save
                                            </button>
                                            <button
                                                onClick={() => { setEditingId(null); setNewStock(''); }}
                                                className="px-3 py-1 border rounded text-sm"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    ) : (
                                        <button
                                            onClick={() => { setEditingId(product._id); setNewStock(product.stock); }}
                                            className="px-3 py-1 border border-primary-600 text-primary-600 rounded text-sm hover:bg-primary-50"
                                        >
                                            Update
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default StockManagement;
