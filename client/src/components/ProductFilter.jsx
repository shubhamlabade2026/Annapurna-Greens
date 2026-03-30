/**
 * ProductFilter Component
 * Filter products by category and price range
 */

import { useState, useEffect } from 'react';
import { FiFilter, FiX } from 'react-icons/fi';

const ProductFilter = ({ filters, onFilterChange, onClear }) => {
    const [showMobileFilters, setShowMobileFilters] = useState(false);
    const [localFilters, setLocalFilters] = useState(filters);

    useEffect(() => {
        setLocalFilters(filters);
    }, [filters]);

    const handleChange = (key, value) => {
        const newFilters = { ...localFilters, [key]: value };
        setLocalFilters(newFilters);
        onFilterChange(newFilters);
    };

    const priceRanges = [
        { label: 'All Prices', min: '', max: '' },
        { label: 'Under ₹50', min: '0', max: '50' },
        { label: '₹50 - ₹100', min: '50', max: '100' },
        { label: '₹100 - ₹200', min: '100', max: '200' },
        { label: 'Above ₹200', min: '200', max: '' },
    ];

    const FilterContent = () => (
        <div className="space-y-6">
            {/* Category Filter */}
            <div>
                <h4 className="font-semibold text-gray-900 mb-3">Category</h4>
                <div className="space-y-2">
                    {[
                        { value: 'all', label: 'All Products' },
                        { value: 'onion', label: '🧅 Onions' },
                        { value: 'vegetable', label: '🥬 Vegetables' },
                        { value: 'fruit', label: '🍎 Fruits' },
                    ].map((option) => (
                        <label key={option.value} className="flex items-center cursor-pointer group">
                            <input
                                type="radio"
                                name="category"
                                value={option.value}
                                checked={localFilters.category === option.value}
                                onChange={(e) => handleChange('category', e.target.value)}
                                className="w-4 h-4 text-primary-600 border-gray-300 focus:ring-primary-500"
                            />
                            <span className="ml-3 text-sm text-gray-600 group-hover:text-primary-600">
                                {option.label}
                            </span>
                        </label>
                    ))}
                </div>
            </div>

            {/* Price Range Filter */}
            <div>
                <h4 className="font-semibold text-gray-900 mb-3">Price Range</h4>
                <div className="space-y-2">
                    {priceRanges.map((range, index) => (
                        <label key={index} className="flex items-center cursor-pointer group">
                            <input
                                type="radio"
                                name="price"
                                checked={
                                    localFilters.minPrice === range.min &&
                                    localFilters.maxPrice === range.max
                                }
                                onChange={() => {
                                    const newFilters = {
                                        ...localFilters,
                                        minPrice: range.min,
                                        maxPrice: range.max
                                    };
                                    setLocalFilters(newFilters);
                                    onFilterChange(newFilters);
                                }}
                                className="w-4 h-4 text-primary-600 border-gray-300 focus:ring-primary-500"
                            />
                            <span className="ml-3 text-sm text-gray-600 group-hover:text-primary-600">
                                {range.label}
                            </span>
                        </label>
                    ))}
                </div>
            </div>

            {/* Sort By */}
            <div>
                <h4 className="font-semibold text-gray-900 mb-3">Sort By</h4>
                <select
                    value={localFilters.sort || 'newest'}
                    onChange={(e) => handleChange('sort', e.target.value)}
                    className="w-full input-field text-sm"
                >
                    <option value="newest">Newest First</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                </select>
            </div>

            {/* Clear Filters */}
            <button
                onClick={onClear}
                className="w-full py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
                Clear All Filters
            </button>
        </div>
    );

    return (
        <>
            {/* Desktop Filter */}
            <div className="hidden lg:block">
                <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                            <FiFilter className="w-5 h-5 mr-2" />
                            Filters
                        </h3>
                    </div>
                    <FilterContent />
                </div>
            </div>

            {/* Mobile Filter Button */}
            <button
                onClick={() => setShowMobileFilters(true)}
                className="lg:hidden fixed bottom-6 right-6 z-40 w-14 h-14 bg-primary-600 text-white rounded-full shadow-lg flex items-center justify-center"
            >
                <FiFilter className="w-6 h-6" />
            </button>

            {/* Mobile Filter Modal */}
            {showMobileFilters && (
                <div className="lg:hidden fixed inset-0 z-50 bg-black/50" onClick={() => setShowMobileFilters(false)}>
                    <div
                        className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl p-6 max-h-[80vh] overflow-y-auto"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
                            <button onClick={() => setShowMobileFilters(false)}>
                                <FiX className="w-6 h-6 text-gray-500" />
                            </button>
                        </div>
                        <FilterContent />
                        <button
                            onClick={() => setShowMobileFilters(false)}
                            className="w-full mt-4 btn-primary"
                        >
                            Apply Filters
                        </button>
                    </div>
                </div>
            )}
        </>
    );
};

export default ProductFilter;
