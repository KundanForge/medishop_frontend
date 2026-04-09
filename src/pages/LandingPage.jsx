import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import { useCart } from "../components/CartContext";

const API_URL = "http://localhost:5000/api/admin/products"; // backend URL
// backend URL

const API_IMAGE_URL = "http://localhost:5000/";

const LandingPage = () => {
  // Static product data


  // const [cartCount, setCartCount] = useState(0);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationProduct, setNotificationProduct] = useState(null);


  const [products, setProducts] = useState([]);

  const { addToCart } = useCart();

  // Fetch all products
  const fetchProducts = async () => {
    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      setProducts(data.products || []); // <- extract the products array
    } catch (err) {
      console.error("Failed to fetch products:", err);
      setProducts([]);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);


  // Load cart from localStorage on component mount
  // useEffect(() => {
  //   const savedCart = localStorage.getItem("cartItems");
  //   if (savedCart) {
  //     const cartItems = JSON.parse(savedCart);
  //     const totalCount = cartItems.reduce(
  //       (total, item) => total + item.quantity,
  //       0
  //     );
  //     setCartCount(totalCount);
  //   }
  // }, []);

  // // Function to add product to cart
  // const addToCart = (product) => {
  //   // Get existing cart from localStorage
  //   const savedCart = localStorage.getItem("cartItems");
  //   let cartItems = savedCart ? JSON.parse(savedCart) : [];

  //   // Check if product already exists in cart
  //   const existingItemIndex = cartItems.findIndex(
  //     (item) => item.id === product.id
  //   );

  //   if (existingItemIndex >= 0) {
  //     // If product exists, increase quantity
  //     cartItems[existingItemIndex].quantity += 1;
  //   } else {
  //     // If product doesn't exist, add it with quantity 1
  //     cartItems.push({ ...product, quantity: 1 });
  //   }

  //   // Save updated cart to localStorage
  //   localStorage.setItem("cartItems", JSON.stringify(cartItems));

  //   // Update cart count
  //   const totalCount = cartItems.reduce(
  //     (total, item) => total + item.quantity,
  //     0
  //   );
  //   setCartCount(totalCount);

  //   // Show notification
  //   setNotificationProduct(product);
  //   setShowNotification(true);

  //   // Hide notification after 2 seconds
  //   setTimeout(() => {
  //     setShowNotification(false);
  //   }, 2000);
  // };

  return (
    <div className="min-h-screen bg-gray-50">
      <ToastContainer />
      {/* Cart Notification */}
      {showNotification && (
        <div className="fixed top-4 right-4 bg-green-600 text-white px-4 py-2 rounded-lg shadow-lg z-50 animate-fadeInOut flex items-center">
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
              d="M5 13l4 4L19 7"
            />
          </svg>
          {notificationProduct?.productName} added to cart!
        </div>
      )}

      {/* Header */}
      {/* <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="text-2xl font-bold text-blue-700 flex items-center">
            <svg
              className="w-8 h-8 mr-2"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M19.5 13.857v-8.5a1 1 0 00-1-1h-3v-2a1 1 0 00-1-1h-8a1 1 0 00-1 1v2h-3a1 1 0 00-1 1v8.5m18 0v6a1 1 0 01-1 1h-1a1 1 0 01-1-1v-1h-12v1a1 1 0 01-1 1h-1a1 1 0 01-1-1v-6m18 0h-18m3-5h12v4h-12v-4zm6-3v2h-4v-2h4z" />
            </svg>
            Medical Shop
          </div>
          <div className="flex items-center space-x-6">
            <nav className="hidden md:flex space-x-6">
              <a
                href="#"
                className="text-gray-600 hover:text-blue-700 transition-colors"
              >
                Home
              </a>

              <a
                href="/login"
                className="text-gray-600 font-bold hover:text-blue-700 transition-colors"
              >
                Login
              </a>

              <a
                href="/signup"
                className="text-gray-600 hover:text-blue-700 transition-colors font-bold"
              >
                SignUp
              </a>
              <a
                href="/products"
                className="text-gray-600 hover:text-blue-700 transition-colors"
              >
                Products
              </a>
              <a
                href="/cart"
                className="text-gray-600 hover:text-blue-700 transition-colors"
              >
                Cart
              </a>
            </nav>
            <div className="relative">
              <a href="/cart">
                <button className="p-2 rounded-full hover:bg-green-100 transition-colors">
                  <svg
                    className="w-6 h-6 text-gray-600"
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
                    <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center animate-bounce">
                      {cartCount}
                    </span>
                  )}
                </button>
              </a>
            </div>
          </div>
        </div>
      </header> */}

      <main>
        {/* Hero/Banner Section */}
        <section className="relative bg-gradient-to-r from-blue-500 to-blue-700 text-white py-20 md:py-28">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 animate-fadeIn">
              Your Trusted Medical Store
            </h1>
            <p className="text-xl md:text-2xl mb-8 max-w-2xl mx-auto">
              Quality healthcare products and medicines for your wellness
            </p>
            <Link
              to="/products"
              className="bg-white text-blue-700 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors duration-300 transform hover:scale-105 shadow-lg"
            >
              Shop Now
            </Link>
          </div>
        </section>

        {/* Featured Products Section */}
        <section className="py-16 container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-4">
              Featured Products
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Carefully selected medical products and medicines for your health and wellness
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {products.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-xl shadow-md overflow-hidden transition-all duration-300 hover:shadow-xl"
              >
                <div className="h-56 overflow-hidden">
                  <img
                    src={`${API_IMAGE_URL}uploads/${product.productImage}`} alt={product.productName}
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
        </section>

        {/* Newsletter Section */}
        <section className="py-16 bg-blue-50">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold text-gray-800 mb-4">
              Join Our Newsletter
            </h2>
            <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
              Subscribe to get exclusive offers and updates on new medical products
            </p>
            <div className="max-w-md mx-auto flex">
              <input
                type="email"
                placeholder="Your email address"
                className="flex-1 px-4 py-3 rounded-l-lg border border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button className="bg-blue-600 text-white px-6 py-3 rounded-r-lg font-semibold hover:bg-blue-700 transition-colors">
                Subscribe
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4">Medical Shop</h3>
              <p className="text-gray-400">
                Your trusted source for quality healthcare and medicines
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Shop</h4>
              <ul className="space-y-2">
                <li>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    All Products
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    New Arrivals
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Best Sellers
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Sale
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2">
                <li>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    About Us
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Careers
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Press
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Sustainability
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2">
                <li>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Contact Us
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    FAQ
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Shipping & Returns
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Terms & Conditions
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
            <p>© 2025 Medical Shop. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* Add custom CSS for animations */}
      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes fadeInOut {
          0% {
            opacity: 0;
            transform: translateY(20px);
          }
          20% {
            opacity: 1;
            transform: translateY(0);
          }
          80% {
            opacity: 1;
            transform: translateY(0);
          }
          100% {
            opacity: 0;
            transform: translateY(20px);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 1s ease-out;
        }
        .animate-fadeInOut {
          animation: fadeInOut 2s ease-in-out;
        }
      `}</style>
    </div>
  );
};

export default LandingPage;