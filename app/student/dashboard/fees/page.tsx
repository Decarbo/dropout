"use client";

import { motion } from "framer-motion";
import { DollarSign, Calendar, AlertCircle, CheckCircle2, Clock, FileText, Download } from "lucide-react";
import { useState } from "react";

export default function FeeDetailsPage() {
  const totalDue = 125000;
  const paidAmount = 85000;
  const pendingAmount = totalDue - paidAmount;
  const dueDate = "2025-12-15";
  const overdue = false; // Set to true for overdue demo

  const feeBreakdown = [
    { label: "Tuition Fee", amount: 90000, paid: 70000 },
    { label: "Hostel Fee", amount: 20000, paid: 15000 },
    { label: "Mess Advance", amount: 8000, paid: 0 },
    { label: "Library & Lab Fee", amount: 5000, paid: 5000 },
    { label: "Sports & Activities", amount: 2000, paid: 2000 },
  ];

  const paymentHistory = [
    { date: "2025-11-10", amount: 50000, method: "UPI", status: "Success", receipt: "#" },
    { date: "2025-10-05", amount: 20000, method: "Net Banking", status: "Success", receipt: "#" },
    { date: "2025-08-20", amount: 15000, method: "Credit Card", status: "Success", receipt: "#" },
  ];

  const [selectedTab, setSelectedTab] = useState<"overview" | "breakdown" | "history">("overview");

  return (
    <div className="space-y-5 p-4 sm:p-6 max-w-5xl mx-auto">
      {/* Header */}
      <motion.div
        className="flex items-center gap-3"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <DollarSign className="text-emerald-400" size={32} />
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Fee Details</h1>
          <p className="text-gray-400 text-sm">Manage and track your college fee payments</p>
        </div>
      </motion.div>

      {/* Summary Card */}
      <motion.div
        className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Total Fee */}
          <div className="text-center md:text-left">
            <p className="text-gray-400 text-sm">Total Semester Fee</p>
            <p className="text-3xl font-bold mt-1">₹{totalDue.toLocaleString()}</p>
          </div>

          {/* Paid Amount */}
          <div className="text-center">
            <p className="text-gray-400 text-sm flex items-center justify-center gap-1">
              <CheckCircle2 size={16} className="text-green-400" />
              Paid Amount
            </p>
            <p className="text-3xl font-bold text-green-400 mt-1">₹{paidAmount.toLocaleString()}</p>
            <div className="w-full bg-white/10 rounded-full h-3 mt-3 overflow-hidden">
              <motion.div
                className="h-full bg-green-500 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${(paidAmount / totalDue) * 100}%` }}
                transition={{ duration: 1.2, ease: "easeOut" }}
              />
            </div>
          </div>

          {/* Pending */}
          <div className="text-center md:text-right">
            <p className="text-gray-400 text-sm flex items-center justify-center md:justify-end gap-1">
              <Clock size={16} className={pendingAmount > 0 ? "text-yellow-400" : "text-green-400"} />
              {pendingAmount > 0 ? "Pending Amount" : "Fully Paid"}
            </p>
            <p className={`text-3xl font-bold mt-1 ${pendingAmount > 0 ? "text-yellow-400" : "text-green-400"}`}>
              ₹{pendingAmount.toLocaleString()}
            </p>
            {pendingAmount > 0 && (
              <div className="flex items-center justify-center md:justify-end gap-2 mt-2 text-sm">
                <Calendar size={16} className="text-gray-400" />
                <span className={overdue ? "text-red-400" : "text-gray-300"}>
                  Due by <strong>{new Date(dueDate).toLocaleDateString("en-IN")}</strong>
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Overdue Warning */}
        {overdue && (
          <motion.div
            className="mt-5 bg-red-900/30 border border-red-500/50 rounded-lg p-4 flex items-center gap-3 text-red-400"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <AlertCircle size={20} />
            <span>Your payment is overdue. Late fee may apply.</span>
          </motion.div>
        )}
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-1 bg-white/5 rounded-xl p-1 w-fit">
        {(["overview", "breakdown", "history"] as const).map((tab) => (
          <motion.button
            key={tab}
            className={`px-5 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
              selectedTab === tab
                ? "bg-cyan-500 text-white shadow-lg"
                : "text-gray-400 hover:text-white"
            }`}
            onClick={() => setSelectedTab(tab)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {tab === "overview" ? "Summary" : tab === "breakdown" ? "Breakdown" : "History"}
          </motion.button>
        ))}
      </div>

      {/* Tab Content */}
      <motion.div
        key={selectedTab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {selectedTab === "overview" && (
          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <FileText size={20} />
              Fee Summary
            </h2>
            <div className="space-y-4">
              {feeBreakdown.map((item, i) => (
                <motion.div
                  key={item.label}
                  className="flex justify-between items-center"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <span className="text-gray-300">{item.label}</span>
                  <div className="flex items-center gap-4 text-sm">
                    <span className={item.paid === item.amount ? "text-green-400" : "text-yellow-400"}>
                      ₹{item.paid.toLocaleString()} / ₹{item.amount.toLocaleString()}
                    </span>
                    {item.paid === item.amount && <CheckCircle2 size={18} className="text-green-400" />}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {selectedTab === "breakdown" && (
          <div className="space-y-4">
            {feeBreakdown.map((item, i) => {
              const percent = (item.paid / item.amount) * 100;
              const isPaid = percent === 100;
              return (
                <motion.div
                  key={item.label}
                  className="bg-white/5 border border-white/10 rounded-xl p-5"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  whileHover={{ scale: 1.02 }}
                >
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="font-medium text-gray-200">{item.label}</h3>
                    <span className={`text-lg font-bold ${isPaid ? "text-green-400" : "text-yellow-400"}`}>
                      ₹{item.paid.toLocaleString()} / ₹{item.amount.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-4 overflow-hidden">
                    <motion.div
                      className={`h-full rounded-full ${isPaid ? "bg-green-500" : "bg-yellow-500"}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${percent}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                    />
                  </div>
                  <p className="text-xs text-gray-400 mt-2 text-right">{percent.toFixed(0)}% paid</p>
                </motion.div>
              );
            })}
          </div>
        )}

        {selectedTab === "history" && (
          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <h2 className="text-lg font-semibold mb-4">Payment History</h2>
            <div className="space-y-4">
              {paymentHistory.map((payment, i) => (
                <motion.div
                  key={i}
                  className="flex items-center justify-between bg-white/5 rounded-lg p-4 border border-white/10"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  whileHover={{ backgroundColor: "rgba(255,255,255,0.08)" }}
                >
                  <div className="flex items-center gap-4">
                    <div className="bg-green-500/20 p-3 rounded-lg">
                      <CheckCircle2 className="text-green-400" size={20} />
                    </div>
                    <div>
                      <p className="font-medium">₹{payment.amount.toLocaleString()}</p>
                      <p className="text-sm text-gray-400">
                        {new Date(payment.date).toLocaleDateString("en-IN")} • {payment.method}
                      </p>
                    </div>
                  </div>
                  <motion.button
                    className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 text-sm"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Download size={16} />
                    Receipt
                  </motion.button>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </motion.div>

      {/* Pay Now Button */}
      {pendingAmount > 0 && (
        <motion.div
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-10"
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          <motion.button
            className="bg-gradient-to-r from-cyan-500 to-emerald-500 text-white font-bold py-4 px-10 rounded-full shadow-2xl flex items-center gap-3"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <DollarSign size={24} />
            Pay Now ₹{pendingAmount.toLocaleString()}
          </motion.button>
        </motion.div>
      )}
    </div>
  );
}
