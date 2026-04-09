import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const API_URL = "http://localhost:5000/api/users"; // backend URL

const LoginForm = () => {
  const navigate = useNavigate(); // ✅ use navigate (not n)
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Login failed"); // ✅ show error if login fails
        return;
      }

      // 
      //   localStorage.setItem("User", data.token);
      // }
      if (data?.token && data?.user) {
        // save token
        localStorage.setItem("token", data.token);

        // save user separately
        localStorage.setItem("user", JSON.stringify(data.user));

        if (data.user.hasAddressSet === false || data.requiresAddressUpdate) {
          navigate("/address");
        } else {
          navigate("/");
        }
      } else {
        alert("Login failed. Please try again.");
      }
    } catch (err) {
      console.error(err);
      alert("Something went wrong. Please try again."); // ✅ user-friendly error
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-100 via-white to-green-50 px-4">
      <div className="w-full max-w-sm backdrop-blur-lg bg-white/80 p-8 rounded-2xl shadow-xl border border-green-200">
        {/* Logo + Heading */}
        <div className="text-center mb-6">
          <h1 className="text-3xl font-extrabold bg-gradient-to-r from-green-600 to-green-400 bg-clip-text text-transparent">
            EcoShop
          </h1>
          <p className="text-sm text-gray-500">Login to your account</p>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@example.com"
              className="mt-1 w-full px-4 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 hover:border-green-400 transition duration-200"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              className="mt-1 w-full px-4 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 hover:border-green-400 transition duration-200"
            />
          </div>

          {/* Submit button */}
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-green-500 to-green-700 text-white py-2.5 text-sm rounded-lg font-semibold shadow-md hover:shadow-lg transform hover:scale-105 transition duration-200"
          >
            Login
          </button>
        </form>

        {/* Signup link */}
        <div className="mt-4 text-center text-sm text-gray-600">
          Don&apos;t have an account?{" "}
          <a href="/signup" className="text-green-600 font-medium hover:underline">
            Sign up
          </a>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
