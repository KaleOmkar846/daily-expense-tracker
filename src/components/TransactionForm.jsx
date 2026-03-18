import { useState } from "react";
import { motion } from "framer-motion";
import { useApp } from "../context/useApp.js";
import { CATEGORIES, CATEGORY_ICONS } from "../utils/constants.js";
import { HiX, HiArrowUp, HiArrowDown } from "react-icons/hi";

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

export default function TransactionForm({ onClose }) {
  const { addTransaction, currentDate, accounts } = useApp();

  const [type, setType] = useState("debit");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState(() => {
    const d = currentDate || new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  });
  const [notes, setNotes] = useState("");
  const [accountId, setAccountId] = useState(() => {
    const def = accounts.find((a) => a.isDefault);
    return def?._id || "";
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || !description || !category) return;
    setSubmitting(true);
    const success = await addTransaction({
      type,
      amount: parseFloat(amount),
      description,
      category,
      date,
      notes,
      account: accountId || undefined,
    });
    setSubmitting(false);
    if (success) onClose();
  };

  const categories = CATEGORIES[type];

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      variants={backdrop}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <motion.div
        className="relative glass-strong rounded-t-3xl sm:rounded-2xl w-full sm:max-w-md max-h-[90vh] overflow-y-auto p-6"
        variants={modal}
      >
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white/40 hover:text-white transition-colors cursor-pointer border-0"
        >
          <HiX size={16} />
        </button>

        <h2 className="text-lg font-bold text-white mb-5">Add Transaction</h2>

        {/* Type Toggle */}
        <div className="flex gap-2 mb-5">
          <button
            type="button"
            onClick={() => {
              setType("debit");
              setCategory("");
            }}
            className={`flex-1 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer border-0 ${
              type === "debit"
                ? "bg-danger/15 text-danger border border-danger/30"
                : "bg-white/5 text-white/40 hover:bg-white/8"
            }`}
          >
            <HiArrowDown size={14} />
            Expense
          </button>
          <button
            type="button"
            onClick={() => {
              setType("credit");
              setCategory("");
            }}
            className={`flex-1 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer border-0 ${
              type === "credit"
                ? "bg-success/15 text-success border border-success/30"
                : "bg-white/5 text-white/40 hover:bg-white/8"
            }`}
          >
            <HiArrowUp size={14} />
            Income
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Amount */}
          <div>
            <label className="text-xs text-white/40 uppercase tracking-wider mb-1.5 block">
              Amount (₹)
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              min="0.01"
              step="0.01"
              required
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-lg font-semibold placeholder-white/20 focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all"
            />
          </div>

          {/* Description */}
          <div>
            <label className="text-xs text-white/40 uppercase tracking-wider mb-1.5 block">
              What was it for?
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Lunch at cafe"
              maxLength={200}
              required
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all"
            />
          </div>

          {/* Category */}
          <div>
            <label className="text-xs text-white/40 uppercase tracking-wider mb-2 block">
              Category
            </label>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer border-0 ${
                    category === cat
                      ? type === "debit"
                        ? "bg-danger/15 text-danger border border-danger/30"
                        : "bg-success/15 text-success border border-success/30"
                      : "bg-white/5 text-white/40 hover:bg-white/8 hover:text-white/60"
                  }`}
                >
                  <span>{CATEGORY_ICONS[cat]}</span>
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Date */}
          <div>
            <label className="text-xs text-white/40 uppercase tracking-wider mb-1.5 block">
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all"
              style={{ colorScheme: "dark" }}
            />
          </div>

          {/* Account */}
          {accounts.length > 0 && (
            <div>
              <label className="text-xs text-white/40 uppercase tracking-wider mb-2 block">
                Account
              </label>
              <div className="flex flex-wrap gap-2">
                {accounts.map((acc) => (
                  <button
                    key={acc._id}
                    type="button"
                    onClick={() => setAccountId(acc._id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer border-0 ${
                      accountId === acc._id
                        ? "bg-gold/15 text-gold border border-gold/30"
                        : "bg-white/5 text-white/40 hover:bg-white/8 hover:text-white/60"
                    }`}
                  >
                    <span>{acc.icon}</span>
                    {acc.name}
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
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add additional notes..."
              maxLength={500}
              rows={2}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all resize-none"
            />
          </div>

          {/* Submit */}
          <motion.button
            type="submit"
            disabled={submitting || !amount || !description || !category}
            className={`w-full py-3.5 rounded-xl text-sm font-bold uppercase tracking-wider transition-all cursor-pointer border-0 ${
              type === "debit"
                ? "bg-gradient-to-r from-danger to-danger-light text-white shadow-lg shadow-danger/20 disabled:opacity-30"
                : "bg-gradient-to-r from-success to-success-light text-surface shadow-lg shadow-success/20 disabled:opacity-30"
            }`}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
          >
            {submitting
              ? "Adding..."
              : type === "debit"
                ? "Add Expense"
                : "Add Income"}
          </motion.button>
        </form>
      </motion.div>
    </motion.div>
  );
}
