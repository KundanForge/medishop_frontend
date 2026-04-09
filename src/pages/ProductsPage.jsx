import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../components/CartContext";

const API_URL = "http://localhost:5000/api/admin/products";
const API_IMAGE_URL = "http://localhost:5000/";

const ProductsPage = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const { addToCart } = useCart();

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const res = await fetch(API_URL);
                const data = await res.json();
                setProducts(data.products || []);
            } catch (err) {
                console.error("Failed to fetch products:", err);
                setProducts([]);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    return (
        <div className="min-h-screen bg-gray-50 py-10">
            <div className="container mx-auto px-4">
                <div className="mb-8 text-center">
                    <h1 className="text-4xl font-bold text-gray-900">All Products</h1>
                    <p className="text-gray-600 mt-3 max-w-2xl mx-auto">
                        Browse our complete catalog of medical products and medicines.
                    </p>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <div className="text-center">
                            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-4 border-blue-600"></div>
                            <p className="mt-4 text-gray-600">Loading products...</p>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                        {products.map((product) => (
                            <div
                                key={product.id}
                                className="bg-white rounded-xl shadow-md overflow-hidden transition-all duration-300 hover:shadow-xl"
                            >
                                <div className="h-56 overflow-hidden">
                                    <img
                                        src={`${API_IMAGE_URL}uploads/${product.productImage}`}
                                        alt={product.productName}
                                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                                    />
                                </div>
                                <div className="p-6">
                                    <h3 className="text-lg font-semibold text-gray-800 mb-2">
                                        {product.productName}
                                    </h3>
                                    <p className="text-xl font-bold text-blue-600 mb-4">
                                        ₹{product.productPrice}
                                    </p>
                                    <div className="space-y-2">
                                        <button
                                            onClick={() => addToCart(product)}
                                            disabled={product.stock <= 0}
                                            className={`w-full py-2 px-4 rounded-lg font-semibold flex items-center justify-center transition-colors duration-300 ${product.stock > 0
                                                ? "bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                                                : "bg-gray-400 text-white cursor-not-allowed opacity-60"
                                                }`}
                                        >
                                            <svg
                                                className="w-5 h-5 mr-2"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                                                />
                                            </svg>
                                            {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
                                        </button>

                                        <Link
                                            to={`/product/${product.id}`}
                                            className="block text-center w-full py-2 px-4 rounded-lg font-semibold bg-white text-blue-600 border border-blue-200 hover:bg-blue-50 transition-colors duration-300"
                                        >
                                            View Details
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProductsPage;
