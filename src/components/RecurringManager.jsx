import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import toast from "react-hot-toast";
import {
  CATEGORIES,
  CATEGORY_ICONS,
  formatCurrency,
} from "../utils/constants.js";
import {
  HiOutlinePlus,
  HiOutlineTrash,
  HiOutlinePause,
  HiOutlinePlay,
  HiX,
  HiArrowUp,
  HiArrowDown,
  HiOutlineClock,
  HiOutlineRefresh,
} from "react-icons/hi";

const FREQUENCY_LABELS = {
  daily: "Daily",
  weekly: "Weekly",
  monthly: "Monthly",
  yearly: "Yearly",
};

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function RecurringManager() {
  const [recurring, setRecurring] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [form, setForm] = useState({
    type: "debit",
    amount: "",
    description: "",
    category: "",
    frequency: "monthly",
    dayOfMonth: "",
    dayOfWeek: "",
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchRecurring = async () => {
    try {
      const { data } = await axios.get("/api/recurring");
      setRecurring(data);
    } catch {
      // fail silently
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchRecurring().finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.amount || !form.description || !form.category) return;

    setSubmitting(true);
    try {
      await axios.post("/api/recurring", {
        ...form,
        amount: parseFloat(form.amount),
        dayOfMonth: form.dayOfMonth ? parseInt(form.dayOfMonth) : undefined,
        dayOfWeek: form.dayOfWeek !== "" ? parseInt(form.dayOfWeek) : undefined,
      });
      toast.success("Recurring transaction created!");
      setForm({
        type: "debit",
        amount: "",
        description: "",
        category: "",
        frequency: "monthly",
        dayOfMonth: "",
        dayOfWeek: "",
        notes: "",
      });
      setShowForm(false);
      await fetchRecurring();
    } catch {
      toast.error("Failed to create recurring transaction");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (id, isActive) => {
    try {
      await axios.put(`/api/recurring/${id}`, { isActive: !isActive });
      await fetchRecurring();
      toast.success(isActive ? "Paused" : "Resumed");
    } catch {
      toast.error("Failed to update");
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/recurring/${id}`);
      toast.success("Deleted");
      await fetchRecurring();
    } catch {
      toast.error("Failed to delete");
    }
  };

  const handleProcess = async () => {
    setProcessing(true);
    try {
      const { data } = await axios.post("/api/recurring/process");
      if (data.processed > 0) {
        toast.success(`Processed ${data.processed} recurring transaction(s)`);
        await fetchRecurring();
      } else {
        toast.success("No recurring transactions due");
      }
    } catch {
      toast.error("Failed to process");
    } finally {
      setProcessing(false);
    }
  };

  const categories = CATEGORIES[form.type];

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
      {/* Process Due Button */}
      {recurring.length > 0 && (
        <motion.button
          onClick={handleProcess}
          disabled={processing}
          className="w-full glass rounded-xl py-3 text-sm font-medium text-gold/70 hover:text-gold flex items-center justify-center gap-2 cursor-pointer border-0 transition-colors"
          whileTap={{ scale: 0.98 }}
        >
          <HiOutlineRefresh
            size={16}
            className={processing ? "animate-spin" : ""}
          />
          {processing ? "Processing..." : "Process Due Transactions"}
        </motion.button>
      )}

      {/* Recurring List */}
      <div className="space-y-3">
        <AnimatePresence initial={false}>
          {recurring.map((item) => (
            <motion.div
              key={item._id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className={`glass rounded-xl p-4 group ${!item.isActive ? "opacity-50" : ""}`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 ${
                    item.type === "credit" ? "bg-success/10" : "bg-danger/10"
                  }`}
                >
                  {CATEGORY_ICONS[item.category] || "📌"}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white truncate">
                    {item.description}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-white/40">
                      {item.category}
                    </span>
                    <span className="text-white/10">·</span>
                    <span className="text-xs text-gold/60 flex items-center gap-1">
                      <HiOutlineClock size={10} />
                      {FREQUENCY_LABELS[item.frequency]}
                      {item.frequency === "monthly" && item.dayOfMonth
                        ? ` on ${item.dayOfMonth}${["th", "st", "nd", "rd"][item.dayOfMonth % 100 > 3 && item.dayOfMonth % 100 < 21 ? 0 : Math.min(item.dayOfMonth % 10, 3)] || "th"}`
                        : ""}
                      {item.frequency === "weekly" &&
                      item.dayOfWeek !== undefined
                        ? ` on ${DAY_NAMES[item.dayOfWeek]}`
                        : ""}
                    </span>
                  </div>
                  {item.nextDue && (
                    <p className="text-[10px] text-white/25 mt-0.5">
                      Next:{" "}
                      {new Date(item.nextDue).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  )}
                </div>

                <div className="text-right shrink-0">
                  <p
                    className={`text-sm font-bold flex items-center gap-1 ${
                      item.type === "credit" ? "text-success" : "text-danger"
                    }`}
                  >
                    {item.type === "credit" ? (
                      <HiArrowUp size={12} />
                    ) : (
                      <HiArrowDown size={12} />
                    )}
                    {formatCurrency(item.amount)}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <motion.button
                    onClick={() => handleToggle(item._id, item.isActive)}
                    className="w-7 h-7 rounded-lg hover:bg-white/5 flex items-center justify-center text-white/30 hover:text-white/60 cursor-pointer border-0"
                    whileTap={{ scale: 0.85 }}
                    title={item.isActive ? "Pause" : "Resume"}
                  >
                    {item.isActive ? (
                      <HiOutlinePause size={13} />
                    ) : (
                      <HiOutlinePlay size={13} />
                    )}
                  </motion.button>
                  <motion.button
                    onClick={() => handleDelete(item._id)}
                    className="w-7 h-7 rounded-lg hover:bg-danger/10 flex items-center justify-center text-white/20 hover:text-danger cursor-pointer border-0"
                    whileTap={{ scale: 0.85 }}
                  >
                    <HiOutlineTrash size={13} />
                  </motion.button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Add Button */}
      <motion.button
        onClick={() => setShowForm(true)}
        className="w-full py-3 rounded-xl border border-dashed border-white/10 hover:border-gold/30 text-white/30 hover:text-gold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer bg-transparent"
        whileHover={{ scale: 1.005 }}
        whileTap={{ scale: 0.99 }}
      >
        <HiOutlinePlus size={16} />
        Add Recurring Transaction
      </motion.button>

      {recurring.length === 0 && !showForm && (
        <div className="glass rounded-2xl p-10 text-center">
          <div className="w-14 h-14 rounded-2xl bg-gold/10 flex items-center justify-center mx-auto mb-3">
            <span className="text-2xl">🔄</span>
          </div>
          <p className="text-white/30 text-sm">No recurring transactions</p>
          <p className="text-white/15 text-xs mt-1">
            Automate your regular income and expenses
          </p>
        </div>
      )}

      {/* Form Modal */}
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
                New Recurring Transaction
              </h2>

              {/* Type Toggle */}
              <div className="flex gap-2 mb-5">
                <button
                  type="button"
                  onClick={() =>
                    setForm((f) => ({ ...f, type: "debit", category: "" }))
                  }
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer border-0 ${
                    form.type === "debit"
                      ? "bg-danger/15 text-danger border border-danger/30"
                      : "bg-white/5 text-white/40"
                  }`}
                >
                  <HiArrowDown size={14} />
                  Expense
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setForm((f) => ({ ...f, type: "credit", category: "" }))
                  }
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer border-0 ${
                    form.type === "credit"
                      ? "bg-success/15 text-success border border-success/30"
                      : "bg-white/5 text-white/40"
                  }`}
                >
                  <HiArrowUp size={14} />
                  Income
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-xs text-white/40 uppercase tracking-wider mb-1.5 block">
                    Amount (₹)
                  </label>
                  <input
                    type="number"
                    value={form.amount}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, amount: e.target.value }))
                    }
                    placeholder="0.00"
                    min="0.01"
                    step="0.01"
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-lg font-semibold placeholder-white/20 focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all"
                  />
                </div>

                <div>
                  <label className="text-xs text-white/40 uppercase tracking-wider mb-1.5 block">
                    Description
                  </label>
                  <input
                    type="text"
                    value={form.description}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, description: e.target.value }))
                    }
                    placeholder="e.g. Netflix subscription"
                    maxLength={200}
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all"
                  />
                </div>

                <div>
                  <label className="text-xs text-white/40 uppercase tracking-wider mb-2 block">
                    Category
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() =>
                          setForm((f) => ({ ...f, category: cat }))
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer border-0 ${
                          form.category === cat
                            ? form.type === "debit"
                              ? "bg-danger/15 text-danger border border-danger/30"
                              : "bg-success/15 text-success border border-success/30"
                            : "bg-white/5 text-white/40 hover:bg-white/8"
                        }`}
                      >
                        <span>{CATEGORY_ICONS[cat]}</span>
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Frequency */}
                <div>
                  <label className="text-xs text-white/40 uppercase tracking-wider mb-2 block">
                    Frequency
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {["daily", "weekly", "monthly", "yearly"].map((freq) => (
                      <button
                        key={freq}
                        type="button"
                        onClick={() =>
                          setForm((f) => ({ ...f, frequency: freq }))
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer border-0 transition-all ${
                          form.frequency === freq
                            ? "bg-gold/15 text-gold border border-gold/30"
                            : "bg-white/5 text-white/40 hover:bg-white/8"
                        }`}
                      >
                        {FREQUENCY_LABELS[freq]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Day-of settings */}
                {form.frequency === "monthly" && (
                  <div>
                    <label className="text-xs text-white/40 uppercase tracking-wider mb-1.5 block">
                      Day of Month
                    </label>
                    <input
                      type="number"
                      value={form.dayOfMonth}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, dayOfMonth: e.target.value }))
                      }
                      placeholder="1-31"
                      min="1"
                      max="31"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all"
                    />
                  </div>
                )}

                {form.frequency === "weekly" && (
                  <div>
                    <label className="text-xs text-white/40 uppercase tracking-wider mb-2 block">
                      Day of Week
                    </label>
                    <div className="flex gap-2">
                      {DAY_NAMES.map((day, i) => (
                        <button
                          key={day}
                          type="button"
                          onClick={() =>
                            setForm((f) => ({
                              ...f,
                              dayOfWeek: i.toString(),
                            }))
                          }
                          className={`flex-1 py-2 rounded-lg text-xs font-medium cursor-pointer border-0 transition-all ${
                            form.dayOfWeek === i.toString()
                              ? "bg-gold/15 text-gold"
                              : "bg-white/5 text-white/40"
                          }`}
                        >
                          {day}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Notes */}
                <div>
                  <label className="text-xs text-white/40 uppercase tracking-wider mb-1.5 block">
                    Notes (optional)
                  </label>
                  <textarea
                    value={form.notes}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, notes: e.target.value }))
                    }
                    placeholder="Any additional notes..."
                    rows={2}
                    maxLength={500}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all resize-none"
                  />
                </div>

                <motion.button
                  type="submit"
                  disabled={
                    submitting ||
                    !form.amount ||
                    !form.description ||
                    !form.category
                  }
                  className={`w-full py-3.5 rounded-xl text-sm font-bold uppercase tracking-wider transition-all cursor-pointer border-0 ${
                    form.type === "debit"
                      ? "bg-gradient-to-r from-danger to-danger-light text-white shadow-lg shadow-danger/20 disabled:opacity-30"
                      : "bg-gradient-to-r from-success to-success-light text-surface shadow-lg shadow-success/20 disabled:opacity-30"
                  }`}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {submitting ? "Creating..." : "Create Recurring"}
                </motion.button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
