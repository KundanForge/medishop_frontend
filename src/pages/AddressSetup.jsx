import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const API_URL = "http://localhost:5000/api/users";

export default function AddressSetup() {
    const navigate = useNavigate();
    const storedUser = JSON.parse(localStorage.getItem("user") || "null");

    const [form, setForm] = useState({
        fullName: "",
        phone: "",
        pincode: "",
        state: "",
        district: "",
        addressLine1: "",
        addressLine2: "",
        landmark: "",
        addressType: "Home",
    });
    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!storedUser) {
            navigate("/login");
            return;
        }

        if (storedUser.hasAddressSet) {
            navigate("/");
        }
    }, [storedUser, navigate]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const validate = () => {
        const currentErrors = {};
        if (!form.fullName.trim()) currentErrors.fullName = "Full name is required.";
        if (!form.phone.trim()) currentErrors.phone = "Phone number is required.";
        if (!/^[0-9]{10,15}$/.test(form.phone.replace(/\D/g, ""))) currentErrors.phone = "Enter a valid phone number.";
        if (!form.pincode.trim()) currentErrors.pincode = "Pincode is required.";
        if (!/^[0-9]{5,6}$/.test(form.pincode.replace(/\D/g, ""))) currentErrors.pincode = "Pincode must be 5 or 6 digits.";
        if (!form.state.trim()) currentErrors.state = "State is required.";
        if (!form.district.trim()) currentErrors.district = "District is required.";
        if (!form.addressLine1.trim()) currentErrors.addressLine1 = "Address line 1 is required.";
        if (form.landmark && form.landmark.trim().length < 3) currentErrors.landmark = "Landmark must be at least 3 characters if provided.";
        if (!form.addressType.trim()) currentErrors.addressType = "Address type is required.";
        setErrors(currentErrors);
        return Object.keys(currentErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;
        if (!storedUser) return;

        setLoading(true);
        setServerError("");

        try {
            const response = await fetch(`${API_URL}/${storedUser.id}/address`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });

            const data = await response.json();
            if (!response.ok) {
                setServerError(data.error || "Unable to save address.");
                setLoading(false);
                return;
            }

            const updatedUser = { ...storedUser, ...data.user };
            localStorage.setItem("user", JSON.stringify(updatedUser));
            navigate("/");
        } catch (err) {
            console.error(err);
            setServerError("Server error. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-100 via-white to-slate-200 p-6 flex items-center justify-center">
            <div className="w-full max-w-4xl rounded-[32px] bg-white shadow-2xl border border-slate-200 overflow-hidden">
                <div className="grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr] gap-8">
                    <div className="bg-slate-950 text-white p-10 flex flex-col justify-between">
                        <div>
                            <div className="inline-flex items-center gap-3 rounded-full bg-emerald-400/10 px-4 py-2 text-sm text-emerald-100 mb-6">
                                <span className="text-lg">📝</span>
                                Complete your profile
                            </div>
                            <h1 className="text-4xl font-extrabold leading-tight mb-4">Set your delivery address</h1>
                            <p className="text-slate-300 leading-relaxed">We need your address to process orders and deliver your medicines safely. Fill this once and you will not be asked again.</p>
                        </div>
                        <div className="space-y-3 text-sm text-slate-400">
                            <p className="font-semibold text-slate-200">Why this is required</p>
                            <p>Delivery only works when your address is stored.</p>
                            <p>Your order will be sent to the entered address.</p>
                            <p>You can update address later from your profile.</p>
                        </div>
                    </div>

                    <div className="p-8 sm:p-10">
                        <h2 className="text-3xl font-bold text-slate-900 mb-2">Address Details</h2>
                        <p className="text-sm text-slate-500 mb-6">Please fill all required fields to continue.</p>

                        {serverError && (
                            <div className="mb-4 rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                                {serverError}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="grid gap-4">
                            <div className="grid sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700">Full Name</label>
                                    <input
                                        name="fullName"
                                        value={form.fullName}
                                        onChange={handleChange}
                                        className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 focus:border-slate-500 focus:outline-none"
                                    />
                                    {errors.fullName && <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700">Phone</label>
                                    <input
                                        name="phone"
                                        value={form.phone}
                                        onChange={handleChange}
                                        className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 focus:border-slate-500 focus:outline-none"
                                    />
                                    {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
                                </div>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700">Pincode</label>
                                    <input
                                        name="pincode"
                                        value={form.pincode}
                                        onChange={handleChange}
                                        className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 focus:border-slate-500 focus:outline-none"
                                    />
                                    {errors.pincode && <p className="mt-1 text-xs text-red-600">{errors.pincode}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700">State</label>
                                    <input
                                        name="state"
                                        value={form.state}
                                        onChange={handleChange}
                                        className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 focus:border-slate-500 focus:outline-none"
                                    />
                                    {errors.state && <p className="mt-1 text-xs text-red-600">{errors.state}</p>}
                                </div>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700">District</label>
                                    <input
                                        name="district"
                                        value={form.district}
                                        onChange={handleChange}
                                        className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 focus:border-slate-500 focus:outline-none"
                                    />
                                    {errors.district && <p className="mt-1 text-xs text-red-600">{errors.district}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700">Address Type</label>
                                    <select
                                        name="addressType"
                                        value={form.addressType}
                                        onChange={handleChange}
                                        className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 focus:border-slate-500 focus:outline-none"
                                    >
                                        <option>Home</option>
                                        <option>Office</option>
                                        <option>Other</option>
                                    </select>
                                    {errors.addressType && <p className="mt-1 text-xs text-red-600">{errors.addressType}</p>}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700">Address Line 1</label>
                                <input
                                    name="addressLine1"
                                    value={form.addressLine1}
                                    onChange={handleChange}
                                    className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 focus:border-slate-500 focus:outline-none"
                                />
                                {errors.addressLine1 && <p className="mt-1 text-xs text-red-600">{errors.addressLine1}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700">Address Line 2 <span className="text-slate-400">(optional)</span></label>
                                <input
                                    name="addressLine2"
                                    value={form.addressLine2}
                                    onChange={handleChange}
                                    className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 focus:border-slate-500 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700">Landmark <span className="text-slate-400">(optional)</span></label>
                                <input
                                    name="landmark"
                                    value={form.landmark}
                                    onChange={handleChange}
                                    className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 focus:border-slate-500 focus:outline-none"
                                />
                                {errors.landmark && <p className="mt-1 text-xs text-red-600">{errors.landmark}</p>}
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="mt-4 w-full rounded-3xl bg-slate-900 text-white py-4 text-sm font-semibold shadow-xl shadow-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading ? "Saving address..." : "Save Address & Continue"}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
