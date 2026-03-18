import { useState } from "react";
import { motion } from "framer-motion";
import { useApp } from "../context/useApp.js";
import { ACCOUNT_TYPES } from "../utils/constants.js";
import { HiX } from "react-icons/hi";
import axios from "axios";
import toast from "react-hot-toast";

const backdrop = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

const modal = {
  hidden: { opacity: 0, y: 60, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 300, damping: 25 },
  },
  exit: { opacity: 0, y: 60, scale: 0.95 },
};

export default function SetupModal() {
  const {
    setShowSetup,
    refreshAccounts,
    refreshData,
    selectedMonth,
    selectedYear,
  } = useApp();
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [type, setType] = useState("bank");
  const [openingBalance, setOpeningBalance] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const selectedType = ACCOUNT_TYPES.find((t) => t.value === type);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    try {
      await axios.post("/api/accounts", {
        name: name.trim(),
        type,
        icon: selectedType?.icon || "💵",
        color: selectedType?.color || "#d4a843",
        openingBalance: parseFloat(openingBalance) || 0,
        month: selectedMonth,
        year: selectedYear,
      });
      toast.success("Account created! You're all set.");
      await refreshAccounts();
      await refreshData();
      setShowSetup(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create account");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      variants={backdrop}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-md" />

      <motion.div
        className="relative glass-strong rounded-2xl w-full max-w-sm overflow-hidden"
        variants={modal}
      >
        <button
          onClick={() => setShowSetup(false)}
          className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white/40 hover:text-white transition-colors cursor-pointer border-0"
        >
          <HiX size={16} />
        </button>

        {/* Step 1: Welcome */}
        {step === 1 && (
          <div className="p-6 text-center">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-gold/20 to-gold/5 flex items-center justify-center mx-auto mb-5 border border-gold/20">
              <span className="text-4xl">👋</span>
            </div>
            <h2 className="text-xl font-bold text-white mb-2">
              Welcome to <span className="text-gold">Daily</span> Expense
              Tracker
            </h2>
            <p className="text-sm text-white/40 mb-6 leading-relaxed">
              Let's set up your first financial account to start tracking your
              money.
            </p>
            <motion.button
              onClick={() => setStep(2)}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-gold to-gold-dark text-surface text-sm font-bold uppercase tracking-wider shadow-lg shadow-gold/20 cursor-pointer border-0 transition-all"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
            >
              Get Started
            </motion.button>
          </div>
        )}

        {/* Step 2: Create Account */}
        {step === 2 && (
          <div className="p-6">
            {/* Progress dots */}
            <div className="flex items-center justify-center gap-2 mb-5">
              <div className="w-2 h-2 rounded-full bg-gold/30" />
              <div className="w-2 h-2 rounded-full bg-gold" />
            </div>

            <h2 className="text-lg font-bold text-white mb-1 text-center">
              Create Your First Account
            </h2>
            <p className="text-xs text-white/35 mb-5 text-center">
              Each account tracks its own opening balance and transactions
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name */}
              <div>
                <label className="text-xs text-white/40 uppercase tracking-wider mb-1.5 block">
                  Account Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. HDFC Savings, Cash"
                  maxLength={50}
                  required
                  autoFocus
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all"
                />
              </div>

              {/* Type */}
              <div>
                <label className="text-xs text-white/40 uppercase tracking-wider mb-2 block">
                  Account Type
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {ACCOUNT_TYPES.map((t) => (
                    <button
                      key={t.value}
                      type="button"
                      onClick={() => setType(t.value)}
                      className={`px-2 py-2 rounded-xl text-[11px] font-medium flex flex-col items-center gap-1 transition-all cursor-pointer border-0 ${
                        type === t.value
                          ? "bg-gold/15 text-gold border border-gold/30"
                          : "bg-white/5 text-white/40 hover:bg-white/8"
                      }`}
                    >
                      <span className="text-base">{t.icon}</span>
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Opening Balance */}
              <div>
                <label className="text-xs text-white/40 uppercase tracking-wider mb-1.5 block">
                  Opening Balance (₹)
                </label>
                <p className="text-[10px] text-white/25 mb-2">
                  How much money is currently in this account?
                </p>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gold font-semibold text-lg">
                    ₹
                  </span>
                  <input
                    type="number"
                    value={openingBalance}
                    onChange={(e) => setOpeningBalance(e.target.value)}
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white text-xl font-bold text-center placeholder-white/20 focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <motion.button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-5 py-3 rounded-xl glass text-white/50 text-sm font-medium cursor-pointer border-0 transition-all hover:text-white/70"
                  whileTap={{ scale: 0.98 }}
                >
                  Back
                </motion.button>
                <motion.button
                  type="submit"
                  disabled={submitting || !name.trim()}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-gold to-gold-dark text-surface text-sm font-bold uppercase tracking-wider shadow-lg shadow-gold/20 disabled:opacity-30 cursor-pointer border-0 transition-all"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {submitting ? "Creating..." : "Create & Start"}
                </motion.button>
              </div>
            </form>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
