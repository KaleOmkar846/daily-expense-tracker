import { useState, useEffect } from "react";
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

export default function EditTransactionModal({ transaction, onClose }) {
  const { updateTransaction, accounts } = useApp();

  const [type, setType] = useState(transaction.type);
  const [amount, setAmount] = useState(transaction.amount.toString());
  const [description, setDescription] = useState(transaction.description);
  const [category, setCategory] = useState(transaction.category);
  const [notes, setNotes] = useState(transaction.notes || "");
  const [accountId, setAccountId] = useState(transaction.account || "");
  const [date, setDate] = useState(() => {
    if (transaction.date) {
      const d = transaction.date;
      if (typeof d === "string" && d.includes("T")) {
        return d.split("T")[0];
      }
      const dt = new Date(d);
      return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
    }
    return "";
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || !description || !category) return;
    setSubmitting(true);
    const success = await updateTransaction(transaction._id, {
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
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      <motion.div
        className="relative glass-strong rounded-t-3xl sm:rounded-2xl w-full sm:max-w-md max-h-[90vh] overflow-y-auto p-6"
        variants={modal}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white/40 hover:text-white transition-colors cursor-pointer border-0"
        >
          <HiX size={16} />
        </button>

        <h2 className="text-lg font-bold text-white mb-5">Edit Transaction</h2>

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
              Description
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
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-gold to-gold-dark text-surface text-sm font-bold uppercase tracking-wider shadow-lg shadow-gold/20 disabled:opacity-30 cursor-pointer border-0 transition-all"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
          >
            {submitting ? "Saving..." : "Save Changes"}
          </motion.button>
        </form>
      </motion.div>
    </motion.div>
  );
}
