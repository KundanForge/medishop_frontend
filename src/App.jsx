


import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { CartProvider } from "./components/CartContext";
import Navbar from "./components/Navbar";
import LandingPage from "./pages/LandingPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import ProductDetails from "./pages/ProductDetailsPage";
import ProductsPage from "./pages/ProductsPage";
import OrderHistory from "./pages/OrderHistory";
import AddressSetup from "./pages/AddressSetup";
import { ToastContainer } from "react-toastify";
import LoginForm from "./pages/Login";
import SignupPage from "./pages/Signup";
import "react-toastify/dist/ReactToastify.css";
import EcommerceAdminDashboard from "./pages/Admin/AddProducts";

function AppRoutes() {
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const needsAddress = user && !user.hasAddressSet;
  const allowedPaths = ["/login", "/signup", "/address"];

  const protect = (element) => {
    if (needsAddress && !allowedPaths.includes(location.pathname)) {
      return <Navigate to="/address" replace />;
    }
    return element;
  };

  return (
    <Routes>
      <Route path="/login" element={<LoginForm />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/address" element={<AddressSetup />} />
      <Route path="/" element={protect(<LandingPage />)} />
      <Route path="/cart" element={protect(<CartPage />)} />
      <Route path="/checkout" element={protect(<CheckoutPage />)} />
      <Route path="/products" element={protect(<ProductsPage />)} />
      <Route path="/product/:id" element={protect(<ProductDetails />)} />
      <Route path="/admin" element={protect(<EcommerceAdminDashboard />)} />
      <Route path="/order-history" element={protect(<OrderHistory />)} />
    </Routes>
  );
}

export default function App() {
  return (
    <CartProvider>
      <Router>
        {/* ToastContainer should be inside Router but outside Routes */}
        <ToastContainer position="top-right" autoClose={3000} />

        <Navbar />
        <AppRoutes />
      </Router>
    </CartProvider>
  );
}