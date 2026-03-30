/**
 * Admin - Manage Products Page
 */

import { useState, useEffect } from 'react';
import { FiPlus, FiEdit, FiTrash2, FiX, FiUpload } from 'react-icons/fi';
import productService from '../../services/productService';
import Loading from '../../components/Loading';
import toast from 'react-hot-toast';

const ManageProducts = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [formData, setFormData] = useState({
        name: '', description: '', category: 'onion', price: '',
        unit: 'kg', stock: '', bulkPrice: '', minBulkQuantity: '10', isOrganic: true
    });
    const [imageFile, setImageFile] = useState(null);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const data = await productService.getProducts({ limit: 100 });
            setProducts(data.products);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const data = new FormData();
        Object.keys(formData).forEach(key => data.append(key, formData[key]));
        if (imageFile) data.append('image', imageFile);

        try {
            if (editingProduct) {
                await productService.updateProduct(editingProduct._id, data);
                toast.success('Product updated');
            } else {
                await productService.createProduct(data);
                toast.success('Product created');
            }
            closeModal();
            fetchProducts();
        } catch (error) {
            toast.error('Failed to save product');
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this product?')) return;
        try {
            await productService.deleteProduct(id);
            toast.success('Product deleted');
            fetchProducts();
        } catch (error) {
            toast.error('Failed to delete');
        }
    };

    const openEditModal = (product) => {
        setEditingProduct(product);
        setFormData({
            name: product.name, description: product.description, category: product.category,
            price: product.price, unit: product.unit, stock: product.stock,
            bulkPrice: product.bulkPrice || '', minBulkQuantity: product.minBulkQuantity || '10',
            isOrganic: product.isOrganic
        });
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingProduct(null);
        setFormData({
            name: '', description: '', category: 'onion', price: '',
            unit: 'kg', stock: '', bulkPrice: '', minBulkQuantity: '10', isOrganic: true
        });
        setImageFile(null);
    };

    if (loading) return <Loading />;

    return (
        <div className="p-8">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Manage Products</h1>
                <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
                    <FiPlus /> Add Product
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <table className="w-full">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stock</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {products.map((product) => (
                            <tr key={product._id} className="hover:bg-gray-50">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center text-xl">
                                            {product.category === 'onion' ? '🧅' : product.category === 'fruit' ? '🍎' : '🥬'}
                                        </div>
                                        <div>
                                            <p className="font-medium">{product.name}</p>
                                            {product.isOrganic && <span className="text-xs text-primary-600">🌿 Organic</span>}
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 capitalize">{product.category}</td>
                                <td className="px-6 py-4">₹{product.price}/{product.unit}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded text-sm ${product.stock > 10 ? 'bg-green-100 text-green-800' :
                                        product.stock > 0 ? 'bg-yellow-100 text-yellow-800' :
                                            'bg-red-100 text-red-800'
                                        }`}>
                                        {product.stock} {product.unit}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex gap-2">
                                        <button onClick={() => openEditModal(product)} className="p-2 text-blue-500 hover:bg-blue-50 rounded">
                                            <FiEdit />
                                        </button>
                                        <button onClick={() => handleDelete(product._id)} className="p-2 text-red-500 hover:bg-red-50 rounded">
                                            <FiTrash2 />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b flex justify-between items-center">
                            <h2 className="text-xl font-semibold">{editingProduct ? 'Edit Product' : 'Add Product'}</h2>
                            <button onClick={closeModal}><FiX className="w-6 h-6" /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="input-label">Name *</label>
                                <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required className="input-field" />
                            </div>
                            <div>
                                <label className="input-label">Description *</label>
                                <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} required rows="3" className="input-field" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="input-label">Category</label>
                                    <select value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} className="input-field">
                                        <option value="onion">🧅 Onion</option>
                                        <option value="vegetable">🥬 Vegetable</option>
                                        <option value="fruit">🍎 Fruit</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="input-label">Unit</label>
                                    <select value={formData.unit} onChange={(e) => setFormData({ ...formData, unit: e.target.value })} className="input-field">
                                        <option value="kg">Kilogram</option>
                                        <option value="gram">Gram</option>
                                        <option value="piece">Piece</option>
                                        <option value="dozen">Dozen</option>
                                    </select>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="input-label">Price (₹) *</label>
                                    <input type="number" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} required min="0" className="input-field" />
                                </div>
                                <div>
                                    <label className="input-label">Stock *</label>
                                    <input type="number" value={formData.stock} onChange={(e) => setFormData({ ...formData, stock: e.target.value })} required min="0" className="input-field" />
                                </div>
                            </div>
                            <div>
                                <label className="input-label">Image</label>
                                <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files[0])} className="input-field" />
                            </div>
                            <label className="flex items-center gap-2">
                                <input type="checkbox" checked={formData.isOrganic} onChange={(e) => setFormData({ ...formData, isOrganic: e.target.checked })} />
                                <span>Certified Organic</span>
                            </label>
                            <button type="submit" className="w-full btn-primary">{editingProduct ? 'Update' : 'Create'} Product</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManageProducts;
