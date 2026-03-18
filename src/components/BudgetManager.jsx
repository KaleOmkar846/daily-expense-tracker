import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import toast from "react-hot-toast";
import { useApp } from "../context/useApp.js";
import {
  CATEGORIES,
  CATEGORY_ICONS,
  CATEGORY_COLORS,
  formatCurrency,
} from "../utils/constants.js";
import {
  HiOutlinePlus,
  HiOutlineTrash,
  HiX,
  HiOutlineExclamation,
  HiOutlineCheck,
} from "react-icons/hi";

export default function BudgetManager() {
  const { selectedMonth, selectedYear } = useApp();
  const [budgets, setBudgets] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    category: "",
    amount: "",
    alertThreshold: "80",
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchBudgets = async () => {
    try {
      const params = `month=${selectedMonth}&year=${selectedYear}`;
      const [budgetRes, summaryRes] = await Promise.all([
        axios.get(`/api/budgets?${params}`),
        axios.get(`/api/budgets/summary?${params}`),
      ]);
      setBudgets(budgetRes.data);
      setSummary(summaryRes.data);
    } catch {
      // fail silently
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchBudgets().finally(() => setLoading(false));
  }, [selectedMonth, selectedYear]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.category || !formData.amount) return;
    setSubmitting(true);
    try {
      await axios.post("/api/budgets", {
        category: formData.category,
        amount: parseFloat(formData.amount),
        alertThreshold: parseInt(formData.alertThreshold) || 80,
        month: selectedMonth,
        year: selectedYear,
      });
      toast.success("Budget saved!");
      setFormData({ category: "", amount: "", alertThreshold: "80" });
      setShowForm(false);
      await fetchBudgets();
    } catch {
      toast.error("Failed to save budget");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/budgets/${id}`);
      toast.success("Budget removed");
      await fetchBudgets();
    } catch {
      toast.error("Failed to delete budget");
    }
  };

  // Categories that don't have a budget yet (only debit categories for budgets)
  const availableCategories = CATEGORIES.debit.filter(
    (cat) => !budgets.find((b) => b.category === cat),
  );

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="glass rounded-2xl p-6 animate-pulse h-24" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Summary Card */}
      {summary && summary.budgetCount > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-gold rounded-2xl p-5"
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-white/60 uppercase tracking-wider">
              Budget Overview
            </h3>
            <span
              className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                summary.percentage > 100
                  ? "bg-danger/15 text-danger"
                  : summary.percentage > 80
                    ? "bg-yellow-500/15 text-yellow-400"
                    : "bg-success/15 text-success"
              }`}
            >
              {summary.percentage}% used
            </span>
          </div>

          <div className="flex items-end justify-between mb-3">
            <div>
              <p className="text-2xl font-bold text-white">
                {formatCurrency(summary.totalSpent)}
              </p>
              <p className="text-xs text-white/40">
                of {formatCurrency(summary.totalBudgeted)} budgeted
              </p>
            </div>
            <p className="text-sm font-semibold text-white/50">
              {formatCurrency(summary.totalBudgeted - summary.totalSpent)}{" "}
              {summary.totalSpent <= summary.totalBudgeted
                ? "remaining"
                : "over"}
            </p>
          </div>

          {/* Overall progress bar */}
          <div className="h-2 bg-white/5 rounded-full overflow-hidden">
            <motion.div
              className={`h-full rounded-full ${
                summary.percentage > 100
                  ? "bg-danger"
                  : summary.percentage > 80
                    ? "bg-yellow-400"
                    : "bg-success"
              }`}
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(summary.percentage, 100)}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          </div>
        </motion.div>
      )}

      {/* Budget List */}
      <div className="space-y-3">
        <AnimatePresence initial={false}>
          {budgets.map((budget) => (
            <motion.div
              key={budget._id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="glass rounded-xl p-4 group"
            >
              <div className="flex items-center gap-3 mb-3">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-base shrink-0"
                  style={{
                    backgroundColor: `${CATEGORY_COLORS[budget.category] || "#78909C"}15`,
                  }}
                >
                  {CATEGORY_ICONS[budget.category] || "📌"}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-white">
                      {budget.category}
                    </p>
                    <div className="flex items-center gap-2">
                      {budget.isOverBudget && (
                        <HiOutlineExclamation
                          className="text-danger"
                          size={16}
                        />
                      )}
                      {!budget.isOverBudget && budget.percentage < 50 && (
                        <HiOutlineCheck className="text-success/50" size={14} />
                      )}
                      <motion.button
                        onClick={() => handleDelete(budget._id)}
                        className="w-7 h-7 rounded-lg bg-white/0 hover:bg-danger/10 flex items-center justify-center text-white/0 group-hover:text-white/20 hover:!text-danger transition-all cursor-pointer border-0"
                        whileTap={{ scale: 0.85 }}
                      >
                        <HiOutlineTrash size={13} />
                      </motion.button>
                    </div>
                  </div>
                  <p className="text-xs text-white/40">
                    {formatCurrency(budget.spent)} of{" "}
                    {formatCurrency(budget.amount)} · {budget.transactionCount}{" "}
                    transactions
                  </p>
                </div>
              </div>

              {/* Progress bar */}
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{
                    backgroundColor: budget.isOverBudget
                      ? "#ff4d6a"
                      : budget.isAlerted
                        ? "#FFCA28"
                        : CATEGORY_COLORS[budget.category] || "#78909C",
                  }}
                  initial={{ width: 0 }}
                  animate={{
                    width: `${Math.min(budget.percentage, 100)}%`,
                  }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                />
              </div>
              <div className="flex justify-between mt-1">
                <span className="text-[10px] text-white/30">0</span>
                <span
                  className={`text-[10px] font-medium ${
                    budget.isOverBudget
                      ? "text-danger"
                      : budget.isAlerted
                        ? "text-yellow-400"
                        : "text-white/40"
                  }`}
                >
                  {budget.percentage}%
                </span>
                <span className="text-[10px] text-white/30">
                  {formatCurrency(budget.amount)}
                </span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Add Budget Button */}
      {availableCategories.length > 0 && (
        <motion.button
          onClick={() => setShowForm(true)}
          className="w-full py-3 rounded-xl border border-dashed border-white/10 hover:border-gold/30 text-white/30 hover:text-gold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer bg-transparent"
          whileHover={{ scale: 1.005 }}
          whileTap={{ scale: 0.99 }}
        >
          <HiOutlinePlus size={16} />
          Add Category Budget
        </motion.button>
      )}

      {budgets.length === 0 && !showForm && (
        <div className="glass rounded-2xl p-10 text-center">
          <div className="w-14 h-14 rounded-2xl bg-gold/10 flex items-center justify-center mx-auto mb-3">
            <span className="text-2xl">📊</span>
          </div>
          <p className="text-white/30 text-sm">No budgets set this month</p>
          <p className="text-white/15 text-xs mt-1">
            Set category budgets to track your spending limits
          </p>
        </div>
      )}

      {/* Budget Form Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setShowForm(false)}
            />
            <motion.div
              className="relative glass-strong rounded-t-3xl sm:rounded-2xl w-full sm:max-w-md max-h-[90vh] overflow-y-auto p-6"
              initial={{ opacity: 0, y: 60, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 60, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
            >
              <button
                onClick={() => setShowForm(false)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white/40 hover:text-white cursor-pointer border-0"
              >
                <HiX size={16} />
              </button>

              <h2 className="text-lg font-bold text-white mb-5">
                Set Category Budget
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Category Selection */}
                <div>
                  <label className="text-xs text-white/40 uppercase tracking-wider mb-2 block">
                    Category
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {availableCategories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() =>
                          setFormData((f) => ({ ...f, category: cat }))
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer border-0 ${
                          formData.category === cat
                            ? "bg-gold/15 text-gold border border-gold/30"
                            : "bg-white/5 text-white/40 hover:bg-white/8"
                        }`}
                      >
                        <span>{CATEGORY_ICONS[cat]}</span>
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Amount */}
                <div>
                  <label className="text-xs text-white/40 uppercase tracking-wider mb-1.5 block">
                    Monthly Limit (₹)
                  </label>
                  <input
                    type="number"
                    value={formData.amount}
                    onChange={(e) =>
                      setFormData((f) => ({ ...f, amount: e.target.value }))
                    }
                    placeholder="5000"
                    min="1"
                    step="1"
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-lg font-semibold placeholder-white/20 focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all"
                  />
                </div>

                {/* Alert Threshold */}
                <div>
                  <label className="text-xs text-white/40 uppercase tracking-wider mb-1.5 block">
                    Alert at (%)
                  </label>
                  <input
                    type="number"
                    value={formData.alertThreshold}
                    onChange={(e) =>
                      setFormData((f) => ({
                        ...f,
                        alertThreshold: e.target.value,
                      }))
                    }
                    min="1"
                    max="100"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all"
                  />
                </div>

                <motion.button
                  type="submit"
                  disabled={
                    submitting || !formData.category || !formData.amount
                  }
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-gold to-gold-dark text-surface text-sm font-bold uppercase tracking-wider shadow-lg shadow-gold/20 disabled:opacity-30 cursor-pointer border-0"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {submitting ? "Saving..." : "Save Budget"}
                </motion.button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
