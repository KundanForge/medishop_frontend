import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useCart } from "../components/CartContext";
import { toast } from "react-toastify";

const API_URL = "http://localhost:5000/api/admin/products";
const API_IMAGE_URL = "http://localhost:5000/";

const ProductDetails = () => {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState("");
  const [quantity, setQuantity] = useState(1);

  // Fetch product by ID
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`${API_URL}/${id}`);
        const data = await res.json();
        if (data.product) {
          setProduct(data.product);
          // Set first image as default
          if (data.product.productImage) {
            setSelectedImage(`${API_IMAGE_URL}uploads/${data.product.productImage}`);
          }
        } else {
          toast.error("Product not found");
        }
      } catch (err) {
        console.error("Failed to fetch product:", err);
        toast.error("Product not found");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProduct();
    } else {
      setLoading(false);
    }
  }, [id]);

  const handleAddToCart = () => {
    if (product.stock <= 0) {
      toast.error("❌ This product is out of stock!");
      return;
    }

    // Add quantity times
    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }
    toast.success(`✅ ${quantity} item(s) added to cart!`);
    setQuantity(1);
  };

  const increaseQuantity = () => {
    if (quantity < product.stock) {
      setQuantity(quantity + 1);
    }
  };

  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-4 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading product...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800">Product not found</h2>
          <p className="text-gray-600 mt-2">The product you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-green-50">
      {/* Header */}
      {/* <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="text-2xl font-bold text-green-800 flex items-center">

          </div>
          <div className="relative">
            <a href="/cart">
              <button className="p-2 rounded-full hover:bg-green-100 transition-colors duration-300">
                <svg
                  className="w-6 h-6 text-green-700"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-green-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center animate-bounce">
                    {cartCount}
                  </span>
                )}
              </button>
            </a>
          </div>
        </div>
      </header> */}

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-xl">
          <div className="flex flex-col md:flex-row">
            {/* Product Images - Left side on desktop, top on mobile */}
            <div className="md:w-1/2 p-6">
              <div className="aspect-square mb-4 overflow-hidden rounded-xl shadow-md transition-transform duration-500 hover:scale-105">
                <img
                  src={selectedImage}
                  alt={product.productName}
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                />
              </div>

              {/* No Thumbnails - Single image product */}
              <p className="text-sm text-gray-500 text-center mt-4">Product Image</p>
            </div>

            {/* Product Details - Right side on desktop, bottom on mobile */}
            <div className="md:w-1/2 p-6 md:border-l md:border-blue-100">
              <h1 className="text-3xl font-bold text-gray-900 mb-4 animate-fadeIn">
                {product.productName}
              </h1>

              <div className="mb-6">
                <span className="text-3xl font-bold text-blue-600">
                  ₹{product.productPrice}
                </span>
              </div>

              <div className="mb-8">
                <h2 className="text-lg font-semibold text-gray-800 mb-3">
                  Description
                </h2>
                <p className="text-gray-700 leading-relaxed">
                  {product.description}
                </p>
              </div>

              <div className="mb-4">
                <h3 className="text-sm font-semibold text-gray-700 mb-2">Category</h3>
                <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                  {product.category}
                </span>
              </div>

              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <span className="text-gray-800 font-medium">Quantity:</span>
                  <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                    <button
                      onClick={decreaseQuantity}
                      disabled={product.stock <= 0}
                      className="px-3 py-2 text-gray-700 hover:bg-gray-100 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      -
                    </button>
                    <span className="px-4 py-1 bg-gray-50 text-gray-800 min-w-10 text-center">
                      {quantity}
                    </span>
                    <button
                      onClick={increaseQuantity}
                      disabled={product.stock <= 0}
                      className="px-3 py-2 text-gray-700 hover:bg-gray-100 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      +
                    </button>
                  </div>
                </div>

                <button
                  onClick={handleAddToCart}
                  disabled={product.stock <= 0}
                  className={`w-full py-3 px-6 rounded-lg font-semibold transition-all duration-300 transform shadow-md hover:shadow-lg ${product.stock > 0
                    ? "bg-blue-600 text-white hover:bg-blue-700 hover:scale-105 cursor-pointer"
                    : "bg-gray-400 text-white cursor-not-allowed opacity-60"
                    }`}
                >
                  {product.stock > 0 ? "🛒 Add to Cart" : "❌ Out of Stock"}
                </button>

                <button className="w-full border border-gray-300 text-gray-700 py-3 px-6 rounded-lg font-semibold hover:bg-gray-50 transition-colors duration-300 flex items-center justify-center disabled:opacity-50" disabled={product.stock <= 0}>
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
                      d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                    />
                  </svg>
                  Add to Wishlist
                </button>
              </div>

              <div className="mt-8 pt-6 border-t border-green-100">
                <div className="flex items-center text-sm text-green-700 mb-3">
                  <svg
                    className="w-5 h-5 mr-2 text-green-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  Free shipping on orders over $50
                </div>
                <div className="flex items-center text-sm text-green-700 mb-3">
                  <svg
                    className="w-5 h-5 mr-2 text-green-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  30-day money-back guarantee
                </div>
                <div className="flex items-center text-sm text-green-700">
                  <svg
                    className="w-5 h-5 mr-2 text-green-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  Eco-friendly packaging
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Add custom CSS for animations */}
      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }
      `}</style>
    </div>
  );
};

export default ProductDetails;