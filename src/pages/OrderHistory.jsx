// import React, { useEffect, useState } from "react";

// const API_URL = "http://localhost:5000"; // backend URL

// const fetchOrderHistory = async (userId) => {
//   try {
//     console.log('Fetching orders from:', `${API_URL}/api/orders/${userId}`);
//     const res = await fetch(`${API_URL}/api/orders/${userId}`);

//     if (res.status === 404) {
//       console.warn('Order endpoint not found (404). Make sure backend route is set up.');
//       return [];
//     }

//     if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
//     const data = await res.json();
//     console.log('Raw response data:', data);
//     // Backend returns array directly, not wrapped in { orders: [] }
//     const orders = Array.isArray(data) ? data : (data.orders || []);
//     console.log('Parsed orders:', orders);
//     return orders;
//   } catch (err) {
//     console.error("Error fetching order history:", err);
//     return [];
//   }
// };

// const OrderHistory = ({ userId }) => {
//   const [orders, setOrders] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [products, setProducts] = useState({});

//   // Fetch product details for order items
//   const fetchProductDetails = async (productIds) => {
//     try {
//       const productsMap = {};
//       const uniqueIds = [...new Set(productIds)];
//       console.log('Fetching details for product IDs:', uniqueIds);

//       for (const productId of uniqueIds) {
//         try {
//           const res = await fetch(`${API_URL}/api/admin/products`);
//           if (res.ok) {
//             const data = await res.json();
//             console.log('All products response:', data);
//             // Build map from all products
//             if (data.products && Array.isArray(data.products)) {
//               data.products.forEach(prod => {
//                 if (uniqueIds.includes(prod.id)) {
//                   productsMap[prod.id] = prod;
//                 }
//               });
//             }
//           }
//         } catch (err) {
//           console.error(`Error fetching product ${productId}:`, err);
//         }
//       }
//       console.log('Products map:', productsMap);
//       setProducts(productsMap);
//     } catch (err) {
//       console.error("Error fetching product details:", err);
//     }
//   };

//   useEffect(() => {
//     console.log('OrderHistory userId:', userId);
//     fetchOrderHistory(userId).then((data) => {
//       console.log('OrderHistory API response:', data);
//       setOrders(data);
//       setLoading(false);

//       // Extract all product IDs and fetch their details
//       const allProductIds = [];
//       data.forEach(order => {
//         order.products.forEach(p => allProductIds.push(p.productId));
//       });
//       if (allProductIds.length > 0) {
//         fetchProductDetails(allProductIds);
//       }
//     });
//   }, [userId]);

//   if (loading) return <div className="text-center py-8">Loading order history...</div>;
//   if (!orders || orders.length === 0) {
//     return (
//       <div className="max-w-4xl mx-auto py-8 px-4">
//         <h2 className="text-2xl font-bold mb-6 text-blue-800">Order History</h2>
//         <div className="text-center py-8 bg-blue-50 rounded-lg">
//           <p className="text-gray-600 mb-2">No orders found for user: {userId}</p>
//           <p className="text-sm text-gray-500">Please check the browser console for detailed logs.</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="max-w-4xl mx-auto py-8 px-4">
//       <h2 className="text-2xl font-bold mb-6 text-blue-800">Order History</h2>
//       {orders.map((order) => (
//         <div key={order.orderId} className="mb-6 p-6 bg-white rounded-lg shadow-md border-l-4 border-blue-600">
//           <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 pb-4 border-b">
//             <div>
//               <span className="text-sm text-gray-500">Order ID</span>
//               <p className="font-semibold text-gray-800">{order.orderId}</p>
//             </div>
//             <div>
//               <span className="text-sm text-gray-500">Date</span>
//               <p className="font-semibold text-gray-800">{new Date(order.createdAt).toLocaleDateString()}</p>
//             </div>
//             <div>
//               <span className="text-sm text-gray-500">Status</span>
//               <p className="font-semibold text-blue-600 capitalize">{order.status || 'Pending'}</p>
//             </div>
//             <div>
//               <span className="text-sm text-gray-500">Total Amount</span>
//               <p className="font-semibold text-blue-700">₹{order.amount}</p>
//             </div>
//           </div>
//           <div>
//             <h4 className="font-semibold text-gray-800 mb-3">Items:</h4>
//             <table className="w-full text-left text-sm">
//               <thead>
//                 <tr className="bg-gray-100">
//                   <th className="px-4 py-2">Product</th>
//                   <th className="px-4 py-2">Quantity</th>
//                   <th className="px-4 py-2">Price</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {order.products.map((item, idx) => {
//                   const product = products[item.productId];
//                   return (
//                     <tr key={idx} className="border-b hover:bg-gray-50">
//                       <td className="px-4 py-2">{product?.productName || `Product ID: ${item.productId}`}</td>
//                       <td className="px-4 py-2">{item.quantity}</td>
//                       <td className="px-4 py-2">₹{product?.productPrice || 'N/A'}</td>
//                     </tr>
//                   );
//                 })}
//               </tbody>
//             </table>
//           </div>
//         </div>
//       ))}
//     </div>
//   );
// };

// export default OrderHistory;



import React, { useEffect, useState } from "react";

const API_URL = "http://localhost:5000";

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState({});
  const [loading, setLoading] = useState(true);

  // ✅ Get logged-in user
  // ✅ Get logged-in user
  const user = JSON.parse(localStorage.getItem("user"));
  const userId = user?.id;

  console.log("User:", user);
  console.log("User ID:", userId);

  // ✅ Fetch Orders
  const fetchOrders = async () => {
    try {
      const res = await fetch(`${API_URL}/api/orders/${userId}`);
      if (!res.ok) throw new Error("Failed to fetch orders");

      const data = await res.json();
      const ordersData = Array.isArray(data) ? data : data.orders || [];
      setOrders(ordersData);

      return ordersData;
    } catch (err) {
      console.error(err);
      return [];
    }
  };

  // ✅ Fetch ALL products only once
  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API_URL}/api/admin/products`);
      const data = await res.json();

      const map = {};
      if (data.products) {
        data.products.forEach((p) => {
          map[p.id] = p;
        });
      }

      setProducts(map);
    } catch (err) {
      console.error("Product fetch error:", err);
    }
  };

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    const loadData = async () => {
      await fetchProducts();   // 🔥 only once
      await fetchOrders();
      setLoading(false);
    };

    loadData();
  }, [userId]);

  // ✅ UI States
  if (!userId) {
    return (
      <div className="text-center py-10 text-red-500 font-semibold">
        Please login to view your orders
      </div>
    );
  }

  if (loading) {
    return <div className="text-center py-10">Loading orders...</div>;
  }

  if (orders.length === 0) {
    return (
      <div className="text-center py-10 text-gray-500">
        No orders found
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto py-8 px-4">
      <h2 className="text-2xl font-bold mb-6 text-blue-800">
        Order History
      </h2>

      {orders.map((order) => (
        <div
          key={order.orderId}
          className="mb-6 p-6 bg-white rounded-lg shadow border-l-4 border-blue-600"
        >
          {/* Order Info */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 border-b pb-4">
            <div>
              <p className="text-sm text-gray-500">Order ID</p>
              <p className="font-semibold">{order.orderId}</p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Date</p>
              <p className="font-semibold">
                {new Date(order.createdAt).toLocaleDateString()}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Status</p>
              <p className="text-blue-600 font-semibold">
                {order.status || "Pending"}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Total</p>
              <p className="font-semibold text-blue-700">
                ₹{order.amount}
              </p>
            </div>
          </div>

          {/* Items */}
          <table className="w-full text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2 text-left">Product</th>
                <th className="px-4 py-2">Qty</th>
                <th className="px-4 py-2">Price</th>
              </tr>
            </thead>

            <tbody>
              {order.products.map((item, i) => {
                const product = products[item.productId];

                return (
                  <tr key={i} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-2">
                      {product?.productName || `Product #${item.productId}`}
                    </td>
                    <td className="px-4 py-2 text-center">
                      {item.quantity}
                    </td>
                    <td className="px-4 py-2 text-center">
                      ₹{product?.productPrice || "N/A"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
};

export default OrderHistory;