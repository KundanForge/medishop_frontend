import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useCart } from "../components/CartContext";
const API_URL = "http://localhost:5000"; // backend URL

const CheckoutPage = () => {

  const { cartItems, clearCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    const user = getUser();

    if (!user) {
      toast.error("Please login first!");
      navigate("/login");
    } else {
      // auto-fill user data (optional but good UX)
      setUserData((prev) => ({
        ...prev,
        name: user.name || "",
        email: user.email || "",
      }));
    }
  }, [navigate]);

  // Function to decrease stock when order is placed
  const decreaseStock = async (products) => {
    try {
      await fetch(`${API_URL}/api/admin/products/decrease-stock`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ products }), // products = [{id, quantity}, ...]
      });
    } catch (err) {
      console.error("Error updating stock:", err);
      // Don't show error to user as order is already placed
    }
  };

  // Function to save order to backend
  // const saveOrder = async (userId, products, amount) => {
  //   try {
  //     const orderPayload = {
  //       userId,
  //       products,
  //       amount,
  //       paymentId: null,
  //     };
  //     console.log('Saving order with payload:', orderPayload);
  //     const res = await fetch(`${API_URL}/api/orders`, {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json",
  //       },
  //       body: JSON.stringify(orderPayload),
  //     });
  //     const responseData = await res.json();
  //     console.log('Save order response:', responseData);
  //     if (!res.ok) throw new Error("Failed to save order: " + (responseData.error || res.statusText));
  //     return responseData;
  //   } catch (err) {
  //     console.error("Error saving order:", err);
  //     toast.error("Failed to place order: " + err.message);
  //     return null;
  //   }
  // };

  const saveOrder = async (userId, products, amount) => {
    try {
      const orderPayload = {
        userId,
        products,
        amount,
        paymentId: null,
      };
      console.log('Saving order with payload:', orderPayload);
      const res = await fetch(`${API_URL}/api/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderPayload),
      });
      const responseData = await res.json();
      console.log('Save order response:', responseData);
      console.log('Order ID from response:', responseData.orderId); // Add this line
      if (!res.ok) throw new Error("Failed to save order: " + (responseData.error || res.statusText));

      // 🆕 Decrease stock after successful order
      const productsForStockUpdate = products.map((p) => ({
        id: p.id,
        quantity: p.quantity,
      }));
      await decreaseStock(productsForStockUpdate);

      return responseData;
    } catch (err) {
      console.error("Error saving order:", err);
      toast.error("Failed to place order: " + err.message);
      return null;
    }
  };

  // Razorpay payment handler
  // const loadRazorpay = (orderAmount, orderId) => {
  //   const options = {
  //     key: "rzp_test_RNuaxoLNDY8oTc", // Provided Razorpay Key ID
  //     amount: Math.round(orderAmount * 100), // in paise
  //     currency: "INR",
  //     name: "Medical Shop",
  //     description: "Order Payment",
  //     handler: async function (response) {
  //       const paymentId = response.razorpay_payment_id;

  //       toast.success("Payment successful! Payment ID: " + paymentId);

  //       // ✅ Call backend to update order
  //       try {
  //         await fetch(`${API_URL}/api/orders/update-payment`, {
  //           method: "PUT",
  //           headers: {
  //             "Content-Type": "application/json",
  //           },
  //           body: JSON.stringify({
  //             orderId: orderId, // you must store this
  //             paymentId: paymentId,
  //             status: "completed",
  //           }),
  //         });

  //         clearCart();
  //         setTimeout(() => navigate("/"), 2000);

  //       } catch (err) {
  //         console.error("Payment update failed:", err);
  //         toast.error("Payment saved failed!");
  //       }
  //     },
  //     prefill: {
  //       name: userData.name,
  //       email: userData.email,
  //     },
  //     theme: {
  //       color: "#2563eb",
  //     },
  //   };
  //   const rzp = new window.Razorpay(options);
  //   rzp.open();
  // };


  const loadRazorpay = (orderAmount, orderId) => {
    if (!window.Razorpay) {
      toast.error("Razorpay checkout not loaded. Refresh the page and try again.");
      return;
    }

    if (!orderId) {
      toast.error("Invalid order ID. Please try again later.");
      return;
    }

    const options = {
      key: "rzp_test_RNuaxoLNDY8oTc",
      amount: Math.round(orderAmount * 100),
      currency: "INR",
      name: "Medical Shop",
      description: "Order Payment",
      handler: async function (response) {
        const paymentId = response.razorpay_payment_id;

        console.log("ORDER UPDATE:", orderId, paymentId);

        try {
          const res = await fetch(
            `${API_URL}/api/orders/${orderId}/payment`,
            {
              method: "PUT",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                paymentId: paymentId,
                status: "completed",
              }),
            }
          );

          const data = await res.json();
          console.log("Update response:", data);

          if (!res.ok) throw new Error(data.error || "Payment update failed");

          toast.success("Payment successful!");

          clearCart();
          setTimeout(() => navigate("/"), 2000);

        } catch (err) {
          console.error("Payment update failed:", err);
          toast.error("Payment update failed!");
        }
      },
      prefill: {
        name: userData.name,
        email: userData.email,
      },
      theme: {
        color: "#2563eb",
      },
    };
    const rzp = new window.Razorpay(options);
    rzp.open();
  };


  const [userData, setUserData] = useState({
    name: "",
    email: "",
    address: "",
    city: "",
    state: "",
    zip: "",
  });

  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [isProcessing, setIsProcessing] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserData((prev) => ({ ...prev, [name]: value }));
  };

  // Totals (fix NaN by validating price/quantity)
  // Debug: log cartItems to console


  // Use productPrice for calculations (matches CartPage)
  const subtotal = cartItems.reduce((sum, item) => {
    let price = item.productPrice;
    let quantity = item.quantity;
    price = typeof price === 'string' ? parseFloat(price) : price;
    quantity = typeof quantity === 'string' ? parseInt(quantity) : quantity;
    price = typeof price === 'number' && !isNaN(price) ? price : 0;
    quantity = typeof quantity === 'number' && !isNaN(quantity) ? quantity : 0;
    return sum + price * quantity;
  }, 0);
  const tax = subtotal * 0.08;
  const shipping = subtotal > 50 ? 0 : 5.99;
  const total = subtotal + tax + shipping;


  const getUser = () => {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  };



  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsProcessing(true);

    const user = getUser();

    if (!user) {
      toast.error("Please login first!");
      navigate("/login");
      return;
    }

    const products = cartItems.map(item => ({
      productId: item.id,
      quantity: item.quantity,
    }));

    const orderResult = await saveOrder(user.id, products, total);

    if (!orderResult) {
      setIsProcessing(false);
      return;
    }

    setIsProcessing(false);

    if (paymentMethod === "cod") {
      toast.success("🎉 Order placed successfully!");

      setTimeout(() => {
        clearCart();
        navigate("/");
      }, 2000);
    } else {
      toast.info("Redirecting to payment...");
      setTimeout(() => {
        loadRazorpay(total, orderResult.orderId);
      }, 2000);
    }
  };

  return (
    <div className="min-h-screen bg-blue-50 py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-blue-800">Checkout</h1>
          <p className="text-blue-600 mt-2">
            Enter your details and complete the order
          </p>
        </header>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Form */}
          <div className="lg:w-2/3">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Shipping */}
                <input
                  type="text"
                  name="name"
                  placeholder="Full Name"
                  value={userData.name}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-blue-300 rounded-lg"
                  required
                />
                <input
                  type="email"
                  name="email"
                  placeholder="Email Address"
                  value={userData.email}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-blue-300 rounded-lg"
                  required
                />

                <input
                  type="text"
                  name="address"
                  placeholder="Street Address"
                  value={userData.address}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-blue-300 rounded-lg"
                  required
                />

                {/* Payment */}
                <h2 className="text-xl font-semibold text-blue-800 mt-6">
                  Payment Method
                </h2>
                <div className="space-y-3">
                  <label className="flex items-center space-x-3">
                    <input
                      type="radio"
                      value="cod"
                      checked={paymentMethod === "cod"}
                      onChange={() => setPaymentMethod("cod")}
                    />
                    <span>Cash on Delivery</span>
                  </label>

                  <label className="flex items-center space-x-3">
                    <input
                      type="radio"
                      value="online"
                      checked={paymentMethod === "online"}
                      onChange={() => setPaymentMethod("online")}
                    />
                    <span>Online Payment</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isProcessing || cartItems.length === 0}
                  className="w-full py-3 px-6 rounded-lg font-semibold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 mt-6"
                >
                  {isProcessing ? "Processing..." : "Place Order"}
                </button>
              </form>
            </div>
          </div>

          {/* Summary */}
          <div className="lg:w-1/3">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-blue-800 mb-4">
                Order Summary
              </h2>

              {/* Cart items list */}
              <div className="space-y-3 mb-4">
                {cartItems.length > 0 ? (
                  cartItems.map((item, index) => (
                    <div
                      key={index}
                      className="flex justify-between items-center border-b pb-2"
                    >
                      <div>
                        <p className="text-gray-800 font-medium">
                          {item.productName || item.title || "Product"}
                        </p>
                        <p className="text-sm text-gray-500">
                          {item.quantity ?? 0} × ₹{typeof item.productPrice === 'number' ? item.productPrice.toFixed(2) : (typeof item.productPrice === 'string' ? parseFloat(item.productPrice).toFixed(2) : '0.00')}
                        </p>
                      </div>
                      <p className="font-semibold text-gray-800">
                        ₹{(typeof item.productPrice === 'number' && typeof item.quantity === 'number' ? (item.quantity * item.productPrice).toFixed(2) : (typeof item.productPrice === 'string' && typeof item.quantity === 'number' ? (item.quantity * parseFloat(item.productPrice)).toFixed(2) : '0.00'))}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500">No items in cart</p>
                )}
              </div>

              {/* Subtotal, tax, shipping, total */}
              <div className="text-sm text-gray-700 space-y-1">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax:</span>
                  <span>₹{tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping:</span>
                  <span>₹{shipping.toFixed(2)}</span>
                </div>
                <hr className="my-2" />
                <div className="flex justify-between font-bold text-blue-800 text-lg">
                  <span>Total:</span>
                  <span>₹{total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;