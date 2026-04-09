// App.jsx
import React, { useState, useEffect } from "react";
import Reports from "./Reports";

const API_URL = "http://localhost:5000/api/admin/products"; // backend URL
const USERS_API_URL = "http://localhost:5000/api/admin/users";
const ORDERS_API_URL = "http://localhost:5000/api/orders";

export default function App() {

  // State for image
  const [file, setFile] = useState(null);
  const [editFile, setEditFile] = useState(null);
  const [activePage, setActivePage] = useState("all");
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [userOrders, setUserOrders] = useState({});
  const [newProduct, setNewProduct] = useState({
    productName: "",
    productPrice: "",
    description: "",
    category: "",
    stock: "",
  });
  const [editProduct, setEditProduct] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showUserDetails, setShowUserDetails] = useState(false);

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

  // Fetch all users
  const fetchUsers = async () => {
    try {
      const res = await fetch(USERS_API_URL);
      const data = await res.json();
      setUsers(data.users || []);
    } catch (err) {
      console.error("Failed to fetch users:", err);
      setUsers([]);
    }
  };

  // Fetch orders for a user
  const fetchUserOrders = async (userId) => {
    try {
      const res = await fetch(`${ORDERS_API_URL}/${userId}`);
      const data = await res.json();
      setUserOrders(prev => ({ ...prev, [userId]: data.orders || [] }));
    } catch (err) {
      console.error("Failed to fetch user orders:", err);
      setUserOrders(prev => ({ ...prev, [userId]: [] }));
    }
  };

  useEffect(() => {
    fetchProducts();
    if (activePage === "users") {
      fetchUsers();
    }
  }, [activePage]);

  // Add product



  // Add product with image
  const handleAddProduct = async (e) => {
    e.preventDefault();

    // Validation
    const { productName, productPrice, description, category, stock } = newProduct;

    if (!productName.trim()) {
      alert("Product name is required.");
      return;
    }
    if (!isNaN(productName)) {
      alert("Product name cannot be a number.");
      return;
    }

    if (!productPrice || productPrice <= 0) {
      alert("Price must be a positive number.");
      return;
    }

    if (!description.trim()) {
      alert("Description is required.");
      return;
    }
    if (!isNaN(description)) {
      alert("Description cannot be a number.");
      return;
    }

    if (!category.trim()) {
      alert("Category is required.");
      return;
    }
    if (!isNaN(category)) {
      alert("Category cannot be a number.");
      return;
    }

    if (stock === "" || stock < 0) {
      alert("Stock must be a non-negative number.");
      return;
    }

    if (!file) {
      alert("Product image is required.");
      return;
    }

    const formData = new FormData();
    formData.append("productName", newProduct.productName);
    formData.append("productPrice", newProduct.productPrice);
    formData.append("description", newProduct.description);
    formData.append("category", newProduct.category);
    formData.append("stock", newProduct.stock);
    formData.append("productImage", file); // Image file

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        body: formData, // formData automatically sets multipart/form-data
      });

      const data = await res.json();
      console.log("Data", data);

      setProducts([...products, data]); // Add new product to state
      setNewProduct({
        productName: "",
        productPrice: "",
        description: "",
        category: "",
        stock: "",
      });
      setFile(null); // reset file input
      alert("✅ Product added successfully!");
      setActivePage("all");
    } catch (err) {
      console.error(err);
    }
  };

  // const handleAddProduct = async (e) => {
  //   e.preventDefault();


  //   try {

  //     const res = await fetch(API_URL, {
  //       method: "POST",
  //       headers: { "Content-Type": "application/json" },
  //       body: JSON.stringify(newProduct),
  //     });

  //     const data = await res.json();
  //         console.log("Data",data);
  //     setProducts([...products, data]); // data = newly added product
  //     setNewProduct({
  //       productName: "",
  //       productPrice: "",
  //       description: "",
  //       category: "",
  //     });
  //     alert("✅ Product added successfully!");
  //     setActivePage("all");
  //   } catch (err) {
  //     console.error(err);
  //   }
  // };

  // Edit product
  const handleEdit = (product) => {
    setEditProduct(product);
    setActivePage("edit");
  };

  // Save edited product
  const handleSaveEdit = async (e) => {
    e.preventDefault();

    // Validation
    const { productName, productPrice, description, category, stock } = editProduct;

    if (!productName.trim()) {
      alert("Product name is required.");
      return;
    }
    if (!isNaN(productName)) {
      alert("Product name cannot be a number.");
      return;
    }

    if (!productPrice || productPrice <= 0) {
      alert("Price must be a positive number.");
      return;
    }

    if (!description.trim()) {
      alert("Description is required.");
      return;
    }
    if (!isNaN(description)) {
      alert("Description cannot be a number.");
      return;
    }

    if (!category.trim()) {
      alert("Category is required.");
      return;
    }
    if (!isNaN(category)) {
      alert("Category cannot be a number.");
      return;
    }

    if (stock === "" || stock < 0) {
      alert("Stock must be a non-negative number.");
      return;
    }

    try {
      let body;
      const config = {};

      // If there's a new image file, use FormData
      if (editFile) {
        const formData = new FormData();
        formData.append("productName", editProduct.productName);
        formData.append("productPrice", editProduct.productPrice);
        formData.append("description", editProduct.description);
        formData.append("category", editProduct.category);
        formData.append("stock", editProduct.stock);
        formData.append("productImage", editFile);
        body = formData;
      } else {
        // If no new image, just update text fields
        body = JSON.stringify(editProduct);
        config.headers = { "Content-Type": "application/json" };
      }

      const res = await fetch(`${API_URL}/${editProduct.id}`, {
        method: "PUT",
        ...config,
        body: body,
      });
      const data = await res.json();
      setProducts(products.map((p) => (p.id === data.id ? data : p)));
      setEditProduct(null);
      setEditFile(null);
      setActivePage("all");
      alert("✅ Product updated successfully!");
    } catch (err) {
      console.error(err);
    }
  };

  // Delete product
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        await fetch(`${API_URL}/${id}`, { method: "DELETE" });
        setProducts(products.filter((p) => p.id !== id));
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Save stock update
  const handleSaveStock = async (product) => {
    try {
      const res = await fetch(`${API_URL}/${product.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stock: product.stock }),
      });
      const data = await res.json();
      setProducts(products.map((p) => (p.id === data.id ? data : p)));
      alert("Stock updated successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to update stock");
    }
  };

  // View user details
  const handleViewUserDetails = async (user) => {
    setSelectedUser(user);
    await fetchUserOrders(user.id);
    setShowUserDetails(true);
  };

  // Delete user
  const handleDeleteUser = async (userId) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      try {
        await fetch(`${USERS_API_URL}/${userId}`, { method: "DELETE" });
        setUsers(users.filter((u) => u.id !== userId));
        alert("User deleted successfully!");
      } catch (err) {
        console.error(err);
        alert("Failed to delete user");
      }
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-64 bg-green-700 text-white p-6 flex flex-col space-y-4">
        <h2 className="text-2xl font-bold mb-6">Admin Panel</h2>
        <button
          className={`text-left px-4 py-2 rounded ${activePage === "all" ? "bg-green-900" : "hover:bg-green-800"
            }`}
          onClick={() => setActivePage("all")}
        >
          All Products
        </button>
        <button
          className={`text-left px-4 py-2 rounded ${activePage === "add" ? "bg-green-900" : "hover:bg-green-800"
            }`}
          onClick={() => setActivePage("add")}
        >
          Add New Product
        </button>
        <button
          className={`text-left px-4 py-2 rounded ${activePage === "productManagement" ? "bg-green-900" : "hover:bg-green-800"
            }`}
          onClick={() => setActivePage("productManagement")}
        >
          📦 Product Management
        </button>
        <button
          className={`text-left px-4 py-2 rounded ${activePage === "users" ? "bg-green-900" : "hover:bg-green-800"
            }`}
          onClick={() => setActivePage("users")}
        >
          👥 User Management
        </button>
        <button
          className={`text-left px-4 py-2 rounded ${activePage === "reports" ? "bg-green-900" : "hover:bg-green-800"
            }`}
          onClick={() => setActivePage("reports")}
        >
          📊 Reports
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 p-6 overflow-y-auto">
        {/* All Products Table */}
        {activePage === "all" && (
          <div>
            <h2 className="text-2xl font-bold mb-4">All Products</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full bg-white shadow-lg rounded-lg overflow-hidden">
                <thead className="bg-green-700 text-white">
                  <tr>
                    <th className="py-2 px-4">ID</th>
                    <th className="py-2 px-4">Title</th>
                    <th className="py-2 px-4">Price</th>
                    <th className="py-2 px-4">Stock</th>
                    <th className="py-2 px-4">Category</th>
                    <th className="py-2 px-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.isArray(products) && products.length > 0 ? (
                    products.map((product) => (
                      <tr key={product.id} className="text-center border-b">
                        <td className="py-2 px-4">{product.id}</td>
                        <td className="py-2 px-4">{product.productName}</td>
                        <td className="py-2 px-4">₹{product.productPrice}</td>
                        <td className="py-2 px-4">
                          <span className={`px-3 py-1 rounded-full text-white ${product.stock > 0 ? "bg-green-600" : "bg-red-600"}`}>
                            {product.stock || 0}
                          </span>
                        </td>
                        <td className="py-2 px-4">{product.category}</td>
                        <td className="py-2 px-4 space-x-2">
                          <button
                            className="bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded"
                            onClick={() => handleEdit(product)}
                          >
                            Edit
                          </button>
                          <button
                            className="bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded"
                            onClick={() => handleDelete(product.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="py-4">
                        No products found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Product Management */}
        {activePage === "productManagement" && (
          <div>
            <h2 className="text-2xl font-bold mb-4">Product Management - Stock Status</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full bg-white shadow-lg rounded-lg overflow-hidden">
                <thead className="bg-green-700 text-white">
                  <tr>
                    <th className="py-2 px-4">ID</th>
                    <th className="py-2 px-4">Title</th>
                    <th className="py-2 px-4">Price</th>
                    <th className="py-2 px-4">Stock</th>
                    <th className="py-2 px-4">Status</th>
                    <th className="py-2 px-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.isArray(products) && products.length > 0 ? (
                    products.map((product) => (
                      <tr key={product.id} className="text-center border-b">
                        <td className="py-2 px-4">{product.id}</td>
                        <td className="py-2 px-4">{product.productName}</td>
                        <td className="py-2 px-4">₹{product.productPrice}</td>
                        <td className="py-2 px-4">
                          <input
                            type="number"
                            value={product.stock || 0}
                            onChange={(e) => {
                              const newStock = parseInt(e.target.value) || 0;
                              setProducts(products.map(p => p.id === product.id ? { ...p, stock: newStock } : p));
                            }}
                            className="w-16 text-center border border-gray-300 rounded px-2 py-1"
                          />
                        </td>
                        <td className="py-2 px-4">
                          <span className={`px-3 py-1 rounded-full text-white ${product.stock > 0 ? "bg-green-600" : "bg-red-600"}`}>
                            {product.stock > 0 ? "In Stock" : "Out of Stock"}
                          </span>
                        </td>
                        <td className="py-2 px-4 space-x-2">
                          <button
                            className="bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded"
                            onClick={() => handleSaveStock(product)}
                          >
                            Update Stock
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="py-4">
                        No products found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* User Management */}
        {activePage === "users" && (
          <div>
            <h2 className="text-2xl font-bold mb-4">User Management</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full bg-white shadow-lg rounded-lg overflow-hidden">
                <thead className="bg-green-700 text-white">
                  <tr>
                    <th className="py-2 px-4">ID</th>
                    <th className="py-2 px-4">Name</th>
                    <th className="py-2 px-4">Email</th>
                    <th className="py-2 px-4">Phone</th>
                    <th className="py-2 px-4">Address Set</th>
                    <th className="py-2 px-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.isArray(users) && users.length > 0 ? (
                    users.map((user) => (
                      <tr key={user.id} className="text-center border-b">
                        <td className="py-2 px-4">{user.id}</td>
                        <td className="py-2 px-4">{user.name || user.fullName}</td>
                        <td className="py-2 px-4">{user.email}</td>
                        <td className="py-2 px-4">{user.phone}</td>
                        <td className="py-2 px-4">
                          <span className={`px-3 py-1 rounded-full text-white ${user.hasAddressSet ? "bg-green-600" : "bg-red-600"}`}>
                            {user.hasAddressSet ? "Yes" : "No"}
                          </span>
                        </td>
                        <td className="py-2 px-4 space-x-2">
                          <button
                            className="bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded"
                            onClick={() => handleViewUserDetails(user)}
                          >
                            View Details
                          </button>
                          <button
                            className="bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded"
                            onClick={() => handleDeleteUser(user.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="py-4">
                        No users found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}




        {activePage === "add" && (
          <div>
            <h2 className="text-2xl font-bold mb-4">Add New Product</h2>
            <form
              onSubmit={handleAddProduct}
              className="space-y-4 max-w-lg bg-white p-6 rounded-lg shadow-lg"
            >
              {["productName", "productPrice", "description", "category", "stock"].map(
                (field) => (
                  <div key={field}>
                    <label className="block mb-1 font-medium">
                      {field.charAt(0).toUpperCase() + field.slice(1)}
                    </label>
                    <input
                      type={field === "productPrice" || field === "stock" ? "number" : "text"}
                      value={newProduct[field]}
                      onChange={(e) =>
                        setNewProduct({
                          ...newProduct,
                          [field]:
                            field === "productPrice" || field === "stock"
                              ? parseFloat(e.target.value)
                              : e.target.value,
                        })
                      }
                      className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring focus:ring-green-300"
                      required
                    />
                  </div>
                )
              )}

              {/* Image upload input */}
              <div>
                <label className="block mb-1 font-medium">Product Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setFile(e.target.files[0])}
                  required
                  className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring focus:ring-green-300"
                />
              </div>

              <button
                type="submit"
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded"
              >
                Add Product
              </button>
            </form>
          </div>
        )}



        {/* Edit Product */}
        {activePage === "edit" && editProduct && (
          <div>
            <h2 className="text-2xl font-bold mb-4">Edit Product</h2>
            <form
              onSubmit={handleSaveEdit}
              className="space-y-4 max-w-lg bg-white p-6 rounded-lg shadow-lg"
            >
              {["productName", "productPrice", "description", "category", "stock"].map(
                (field) => (
                  <div key={field}>
                    <label className="block mb-1 font-medium">
                      {field.charAt(0).toUpperCase() + field.slice(1)}
                    </label>
                    <input
                      type={field === "productPrice" || field === "stock" ? "number" : "text"}
                      value={editProduct[field]}
                      onChange={(e) =>
                        setEditProduct({
                          ...editProduct,
                          [field]:
                            field === "productPrice" || field === "stock"
                              ? parseFloat(e.target.value)
                              : e.target.value,
                        })
                      }
                      className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring focus:ring-green-300"
                      required
                    />
                  </div>
                )
              )}

              {/* Current Product Image */}
              {editProduct.productImage && (
                <div>
                  <label className="block mb-1 font-medium">Current Image</label>
                  <img
                    src={editProduct.productImage}
                    alt="Current product"
                    className="h-32 w-32 object-cover rounded border"
                  />
                </div>
              )}

              {/* Image upload input */}
              <div>
                <label className="block mb-1 font-medium">Change Product Image (Optional)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setEditFile(e.target.files[0])}
                  className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring focus:ring-green-300"
                />
              </div>
              <div className="space-x-2">
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
                >
                  Save
                </button>
                <button
                  type="button"
                  className="bg-gray-400 hover:bg-gray-500 text-white px-4 py-2 rounded"
                  onClick={() => {
                    setActivePage("all");
                    setEditFile(null);
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Reports Section */}
        {activePage === "reports" && (
          <Reports />
        )}
      </div>

      {/* User Details Modal */}
      {showUserDetails && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg max-w-4xl w-full max-h-[80vh] overflow-y-auto">
            <h3 className="text-xl font-bold mb-4">User Details</h3>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <h4 className="font-semibold">Basic Info</h4>
                <p><strong>ID:</strong> {selectedUser.id}</p>
                <p><strong>Name:</strong> {selectedUser.name || selectedUser.fullName}</p>
                <p><strong>Email:</strong> {selectedUser.email}</p>
                <p><strong>Phone:</strong> {selectedUser.phone}</p>
              </div>
              <div>
                <h4 className="font-semibold">Address</h4>
                {selectedUser.hasAddressSet ? (
                  <>
                    <p><strong>Full Name:</strong> {selectedUser.fullName}</p>
                    <p><strong>Phone:</strong> {selectedUser.phone}</p>
                    <p><strong>Pincode:</strong> {selectedUser.pincode}</p>
                    <p><strong>State:</strong> {selectedUser.state}</p>
                    <p><strong>District:</strong> {selectedUser.district}</p>
                    <p><strong>Address Line 1:</strong> {selectedUser.addressLine1}</p>
                    <p><strong>Address Line 2:</strong> {selectedUser.addressLine2}</p>
                    <p><strong>Landmark:</strong> {selectedUser.landmark}</p>
                    <p><strong>Address Type:</strong> {selectedUser.addressType}</p>
                  </>
                ) : (
                  <p>No address set</p>
                )}
              </div>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Orders</h4>
              {userOrders[selectedUser.id] && userOrders[selectedUser.id].length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full bg-gray-50 rounded">
                    <thead className="bg-gray-200">
                      <tr>
                        <th className="py-1 px-2">Order ID</th>
                        <th className="py-1 px-2">Total</th>
                        <th className="py-1 px-2">Status</th>
                        <th className="py-1 px-2">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {userOrders[selectedUser.id].map((order) => (
                        <tr key={order.id} className="text-center">
                          <td className="py-1 px-2">{order.id}</td>
                          <td className="py-1 px-2">₹{order.total}</td>
                          <td className="py-1 px-2">{order.status}</td>
                          <td className="py-1 px-2">{new Date(order.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p>No orders found</p>
              )}
            </div>
            <div className="mt-4 text-right">
              <button
                className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded"
                onClick={() => setShowUserDetails(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}