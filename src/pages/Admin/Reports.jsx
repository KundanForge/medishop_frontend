import React, { useState, useEffect } from "react";
import { jsPDF } from "jspdf";

const API_URL = "http://localhost:5000/api";

export default function Reports() {
    const [reportType, setReportType] = useState("daily"); // daily, weekly, monthly
    const [reportData, setReportData] = useState([]);
    const [totalRevenue, setTotalRevenue] = useState(0);
    const [totalOrders, setTotalOrders] = useState(0);
    const [loading, setLoading] = useState(false);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);

    // Get date range (last 30 days)
    const getDateRange = () => {
        const endDate = new Date();
        const startDate = new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000);
        return {
            startDate: startDate.toISOString().split("T")[0],
            endDate: endDate.toISOString().split("T")[0]
        };
    };

    // Fetch reports from backend
    const fetchReports = async (type) => {
        setLoading(true);
        try {
            let res;

            if (type === "daily") {
                res = await fetch(`${API_URL}/reports/daily?date=${selectedDate}`);
            } else if (type === "weekly") {
                const { startDate, endDate } = getDateRange();
                res = await fetch(`${API_URL}/reports/weekly?startDate=${startDate}&endDate=${endDate}`);
            } else if (type === "monthly") {
                const now = new Date();
                const year = now.getFullYear();
                const month = String(now.getMonth() + 1).padStart(2, "0");
                res = await fetch(`${API_URL}/reports/monthly?year=${year}&month=${month}`);
            }

            const data = await res.json();

            if (type === "daily") {
                if (data.report) {
                    setReportData([data.report]);
                    setTotalRevenue(data.report.totalRevenue || 0);
                    setTotalOrders(data.report.totalOrders || 0);
                } else {
                    setReportData([]);
                    setTotalRevenue(0);
                    setTotalOrders(0);
                }
            } else if (type === "weekly") {
                if (data.report && Array.isArray(data.report)) {
                    setReportData(data.report);
                    const total = data.report.reduce((sum, item) => sum + (item.totalRevenue || 0), 0);
                    const orders = data.report.reduce((sum, item) => sum + (item.totalOrders || 0), 0);
                    setTotalRevenue(total);
                    setTotalOrders(orders);
                } else {
                    setReportData([]);
                    setTotalRevenue(0);
                    setTotalOrders(0);
                }
            } else if (type === "monthly") {
                if (data.report) {
                    setReportData([data.report]);
                    setTotalRevenue(data.report.totalRevenue || 0);
                    setTotalOrders(data.report.totalOrders || 0);
                } else {
                    setReportData([]);
                    setTotalRevenue(0);
                    setTotalOrders(0);
                }
            }
        } catch (err) {
            console.error("Error fetching report:", err);
            alert("Error fetching report");
            setReportData([]);
            setTotalRevenue(0);
            setTotalOrders(0);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReports(reportType);
    }, [reportType, selectedDate]);

    const getReportPeriodLabel = () => {
        if (reportType === "daily") return selectedDate;
        if (reportType === "weekly") {
            const { startDate, endDate } = getDateRange();
            return `${startDate} to ${endDate}`;
        }
        const now = new Date();
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    };

    const formatCurrency = (value) => {
        const amount = Number(value || 0);
        return `Rs ${amount.toFixed(2)}`;
    };

    const downloadReportPDF = () => {
        if (reportData.length === 0) {
            alert("No report data available to download.");
            return;
        }

        const doc = new jsPDF({ orientation: "landscape" });
        doc.setFont("helvetica", "normal");
        doc.setFontSize(18);
        doc.text("Sales Report", 14, 20);
        doc.setFontSize(12);
        doc.text(`Report Type: ${reportType.charAt(0).toUpperCase() + reportType.slice(1)}`, 14, 30);
        doc.text(`Period: ${getReportPeriodLabel()}`, 14, 38);
        doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 46);

        const startY = 58;
        const rowHeight = 10;

        doc.setFontSize(12);
        doc.text("Period", 14, startY);
        doc.text("Orders", 90, startY);
        doc.text("Revenue", 130, startY);
        doc.text("Avg Order Value", 175, startY);

        let y = startY + rowHeight;
        reportData.forEach((item) => {
            const avgOrder = ((item.totalRevenue || 0) / (item.totalOrders || 1)).toFixed(2);
            doc.text(formatDateRange(item), 14, y);
            doc.text(String(item.totalOrders || 0), 90, y);
            doc.text(formatCurrency(item.totalRevenue), 130, y);
            doc.text(formatCurrency(avgOrder), 175, y);
            y += rowHeight;
            if (y > 180) {
                doc.addPage();
                y = 20;
            }
        });

        const footerY = y + 10;
        doc.setFontSize(14);
        doc.text(`Total Orders: ${totalOrders}`, 14, footerY);
        doc.text(`Total Revenue: ${formatCurrency(totalRevenue)}`, 120, footerY);

        doc.save(`sales-report-${reportType}-${Date.now()}.pdf`);
    };

    const getReportTitle = () => {
        if (reportType === "daily") return "📅 Daily Report";
        if (reportType === "weekly") return "📊 Weekly Report";
        return "📈 Monthly Report";
    };

    const getDateLabel = () => {
        if (reportType === "daily") return "Date";
        if (reportType === "weekly") return "Week (Start - End)";
        return "Month";
    };

    const formatDateRange = (item) => {
        if (reportType === "daily") {
            return formatFriendlyDate(item.orderDate);
        } else if (reportType === "weekly") {
            return `${item.weekStart} - ${item.weekEnd}`;
        } else if (reportType === "monthly") {
            return `${item.year}-${String(item.month).padStart(2, "0")}`;
        }
        return "N/A";
    };

    const formatFriendlyDate = (dateString) => {
        if (!dateString) return "N/A";
        const date = new Date(dateString);
        if (Number.isNaN(date.getTime())) return dateString;
        return date.toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: reportType === "daily" ? "short" : undefined,
        });
    };

    return (
        <div className="min-h-screen bg-slate-50 p-6">
            <div className="max-w-7xl mx-auto">
                <div className="rounded-[32px] bg-gradient-to-r from-slate-950 via-slate-800 to-slate-900 text-white p-10 shadow-2xl overflow-hidden mb-10">
                    <div className="absolute inset-x-0 top-0 h-56 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.15),transparent_40%)] pointer-events-none" />
                    <div className="relative z-10 grid gap-6 xl:grid-cols-[1.4fr_0.9fr] items-center">
                        <div>
                            <p className="text-sm uppercase tracking-[0.4em] text-sky-300/80">Admin Dashboard</p>
                            <h1 className="mt-4 text-5xl font-extrabold tracking-tight leading-tight">Sales Reports & Analytics</h1>
                            <p className="mt-4 max-w-3xl text-slate-300 text-lg">Monitor your daily, weekly, and monthly revenue performance, and export any report directly to PDF with one click.</p>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="rounded-3xl bg-white/10 border border-white/10 p-6 backdrop-blur-sm">
                                <p className="text-sm text-slate-200">Current Period</p>
                                <p className="mt-3 text-2xl font-semibold">{getReportPeriodLabel()}</p>
                            </div>
                            <div className="rounded-3xl bg-white/10 border border-white/10 p-6 backdrop-blur-sm">
                                <p className="text-sm text-slate-200">Download</p>
                                <button
                                    onClick={downloadReportPDF}
                                    className="mt-3 inline-flex items-center gap-2 rounded-full bg-emerald-400 px-5 py-3 text-sm font-semibold text-slate-950 shadow-xl shadow-emerald-500/20 hover:bg-emerald-300"
                                >
                                    📄 Download PDF
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-[1.6fr_0.95fr] mb-10">
                    <div className="rounded-[28px] bg-white p-8 shadow-lg border border-slate-200">
                        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-500 mb-6">Report Selector</p>
                        <div className="grid gap-4 sm:grid-cols-3">
                            <button
                                onClick={() => setReportType("daily")}
                                className={`rounded-3xl py-4 px-5 text-sm font-semibold transition ${reportType === "daily"
                                    ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20"
                                    : "bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200"
                                    }`}
                            >
                                📅 Daily
                            </button>
                            <button
                                onClick={() => setReportType("weekly")}
                                className={`rounded-3xl py-4 px-5 text-sm font-semibold transition ${reportType === "weekly"
                                    ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20"
                                    : "bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200"
                                    }`}
                            >
                                📊 Weekly
                            </button>
                            <button
                                onClick={() => setReportType("monthly")}
                                className={`rounded-3xl py-4 px-5 text-sm font-semibold transition ${reportType === "monthly"
                                    ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20"
                                    : "bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200"
                                    }`}
                            >
                                📈 Monthly
                            </button>
                        </div>

                        <div className="mt-6 rounded-[24px] bg-slate-50 border border-slate-200 p-5">
                            <p className="text-sm text-slate-500">Selected Date</p>
                            <div className="mt-3 flex flex-col sm:flex-row sm:items-center gap-4">
                                <input
                                    type="date"
                                    value={selectedDate}
                                    onChange={(e) => setSelectedDate(e.target.value)}
                                    className="w-full sm:w-auto rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500"
                                />
                                <span className="text-sm text-slate-500">Use this date for daily report selection.</span>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-[28px] bg-white p-8 shadow-lg border border-slate-200">
                        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-500 mb-6">Quick Insights</p>
                        <div className="grid gap-4">
                            <div className="rounded-3xl bg-slate-100 p-5">
                                <p className="text-sm text-slate-500">Revenue</p>
                                <p className="mt-3 text-3xl font-bold text-slate-900">₹{totalRevenue.toLocaleString()}</p>
                            </div>
                            <div className="rounded-3xl bg-slate-100 p-5">
                                <p className="text-sm text-slate-500">Orders</p>
                                <p className="mt-3 text-3xl font-bold text-slate-900">{totalOrders}</p>
                            </div>
                            <div className="rounded-3xl bg-slate-100 p-5">
                                <p className="text-sm text-slate-500">Average Order</p>
                                <p className="mt-3 text-3xl font-bold text-slate-900">₹{(totalRevenue / Math.max(totalOrders, 1)).toFixed(2)}</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="rounded-[28px] bg-white p-6 shadow-lg border border-slate-200">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                        <div>
                            <h2 className="text-3xl font-bold text-slate-900">{getReportTitle()}</h2>
                            <p className="text-sm text-slate-500 mt-1">Period: {getReportPeriodLabel()}</p>
                        </div>
                        <button
                            onClick={downloadReportPDF}
                            className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 hover:bg-emerald-400"
                        >
                            📄 Download PDF
                        </button>
                    </div>

                    {/* Loading State */}
                    {loading && (
                        <div className="bg-white rounded-3xl p-8 text-center border border-slate-200">
                            <div className="inline-block">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-blue-600"></div>
                            </div>
                            <p className="text-slate-600 mt-4 font-medium">Loading report...</p>
                        </div>
                    )}

                    {/* Report Table */}
                    {!loading && (
                        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                            {reportData.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead className="bg-gray-100 border-b-2 border-gray-200">
                                            <tr>
                                                <th className="px-6 py-4 text-left text-gray-700 font-semibold">
                                                    {getDateLabel()}
                                                </th>
                                                <th className="px-6 py-4 text-center text-gray-700 font-semibold">
                                                    📦 Orders
                                                </th>
                                                <th className="px-6 py-4 text-center text-gray-700 font-semibold">
                                                    💰 Revenue
                                                </th>
                                                <th className="px-6 py-4 text-center text-gray-700 font-semibold">
                                                    💵 Avg Order Value
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {reportData.map((item, index) => (
                                                <tr
                                                    key={index}
                                                    className={`border-b border-gray-200 hover:bg-gray-50 transition-colors duration-200 ${index % 2 === 0 ? "bg-gray-50" : "bg-white"
                                                        }`}
                                                >
                                                    <td className="px-6 py-4 text-gray-800 font-medium">
                                                        {formatDateRange(item)}
                                                    </td>
                                                    <td className="px-6 py-4 text-center">
                                                        <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full font-semibold">
                                                            {item.totalOrders || 0}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-center">
                                                        <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full font-semibold">
                                                            ₹{(item.totalRevenue || 0).toLocaleString()}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-center text-gray-700">
                                                        ₹{((item.totalRevenue || 0) / (item.totalOrders || 1)).toFixed(2)}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="p-8 text-center text-gray-500">
                                    <p className="text-lg font-medium">No data available for this period</p>
                                    <p className="text-sm text-gray-400 mt-2">Try selecting a different time range</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Stats Footer */}
                    {!loading && reportData.length > 0 && (
                        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-blue-50 rounded-lg p-4 border-l-4 border-blue-600">
                                <p className="text-gray-600 font-medium">Total Periods</p>
                                <h3 className="text-3xl font-bold text-blue-600 mt-2">{reportData.length}</h3>
                            </div>
                            <div className="bg-orange-50 rounded-lg p-4 border-l-4 border-orange-600">
                                <p className="text-gray-600 font-medium">Average Orders</p>
                                <h3 className="text-3xl font-bold text-orange-600 mt-2">
                                    {(totalOrders / reportData.length).toFixed(1)}
                                </h3>
                            </div>
                            <div className="bg-green-50 rounded-lg p-4 border-l-4 border-green-600">
                                <p className="text-gray-600 font-medium">Average Revenue</p>
                                <h3 className="text-3xl font-bold text-green-600 mt-2">
                                    ₹{(totalRevenue / reportData.length).toFixed(0)}
                                </h3>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
