

import React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useCart } from "../components/CartContext";

export default function Navbar() {
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  // ✅ Safe user fetch
  const userData = JSON.parse(localStorage.getItem("user") || "null");

  // ✅ Logout handler
  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <nav className="flex items-center justify-between px-4 bg-white shadow-sm sticky top-0 z-10">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">

        {/* Logo */}
        <div className="text-2xl font-bold text-blue-700">
          Medical Shop
        </div>

        <div className="flex items-center justify-end space-x-6">

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-6 text-sm font-medium">

            <Link
              to="/"
              className="text-gray-600 hover:text-blue-700 transition-colors duration-200"
            >
              Home
            </Link>

            <Link
              to="/products"
              className="text-gray-600 hover:text-blue-700 transition-colors duration-200"
            >
              Products
            </Link>

            {/* Cart Icon */}
            {location.pathname !== "/cart" && (
              <div className="relative">
                <Link to="/cart">
                  <button className="relative p-2 rounded-full hover:bg-green-100 transition duration-200">
                    <span className="text-lg">🛒</span>

                    {cartCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs font-semibold rounded-full w-5 h-5 flex items-center justify-center shadow">
                        {cartCount}
                      </span>
                    )}
                  </button>
                </Link>
              </div>
            )}

            {/* ✅ Auth आधारित UI */}
            {userData ? (
              <>


                <Link
                  to="/order-history"
                  className="text-gray-600 hover:text-blue-700 transition-colors duration-200"
                >
                  My Orders
                </Link>

                {/* User Greeting */}
                <span className="text-green-600 font-semibold">
                  Hi, {userData.user?.name || userData.name}
                </span>

                <button
                  onClick={handleLogout}
                  className="text-red-500 hover:text-red-700 transition-colors duration-200"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-gray-700 hover:text-blue-700 font-semibold transition-colors duration-200"
                >
                  Login
                </Link>

                <Link
                  to="/signup"
                  className="text-gray-700 hover:text-blue-700 font-semibold transition-colors duration-200"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>


        </div>
      </div>
    </nav>
  );
}