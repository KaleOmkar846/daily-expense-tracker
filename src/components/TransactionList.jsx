import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "../context/useApp.js";
import {
  HiOutlineTrash,
  HiOutlinePencil,
  HiArrowUp,
  HiArrowDown,
  HiOutlineInbox,
} from "react-icons/hi";
import { CATEGORY_ICONS, formatCurrency } from "../utils/constants.js";

// Extract date key from ISO string without timezone conversion
function toDateKey(isoString) {
  // MongoDB returns ISO like "2026-02-16T00:00:00.000Z"
  // Extract the date part directly to avoid timezone shifts
  if (typeof isoString === "string" && isoString.includes("T")) {
    return isoString.split("T")[0];
  }
  // Fallback: use UTC methods
  const d = new Date(isoString);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
}

// Group transactions by day
function groupByDay(transactions) {
  const groups = {};
  transactions.forEach((t) => {
    const key = toDateKey(t.date);
    if (!groups[key]) groups[key] = [];
    groups[key].push(t);
  });

  // Sort keys descending (newest first)
  return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a));
}

function getDayLabel(dateKey, currentDate) {
  const [year, month, day] = dateKey.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  const today = new Date(currentDate);
  today.setHours(0, 0, 0, 0);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const dateOnly = new Date(date);
  dateOnly.setHours(0, 0, 0, 0);

  if (dateOnly.getTime() === today.getTime()) return "Today";
  if (dateOnly.getTime() === yesterday.getTime()) return "Yesterday";

  return date.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

function getDayTotal(items) {
  let credits = 0;
  let debits = 0;
  items.forEach((t) => {
    if (t.type === "credit") credits += t.amount;
    else debits += t.amount;
  });
  return { credits, debits, net: credits - debits };
}

export default function TransactionList({ onEdit }) {
  const { transactions, deleteTransaction, currentDate, accounts } = useApp();
  const [deletingId, setDeletingId] = useState(null);

  const grouped = useMemo(() => groupByDay(transactions), [transactions]);

  // Build account lookup map
  const accountMap = useMemo(() => {
    const map = {};
    accounts.forEach((a) => {
      map[a._id] = a;
    });
    return map;
  }, [accounts]);

  const handleDelete = async (id) => {
    setDeletingId(id);
    await deleteTransaction(id);
    setDeletingId(null);
  };

  const fmtCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
    }).format(amount);

  const formatTime = (createdAt) => {
    const d = new Date(createdAt);
    return d.toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  if (!transactions.length) {
    return (
      <div className="glass rounded-2xl p-10 text-center h-full flex flex-col items-center justify-center">
        <HiOutlineInbox className="mx-auto text-white/10 mb-3" size={48} />
        <p className="text-white/30 text-sm">No transactions this month</p>
        <p className="text-white/15 text-xs mt-1">
          Tap the + button to add your first one
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {grouped.map(([dateKey, items]) => {
        const dayTotal = getDayTotal(items);

        return (
          <motion.div
            key={dateKey}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {/* Day Header */}
            <div className="flex items-center justify-between mb-2 px-1">
              <h3 className="text-xs font-semibold text-white/50 uppercase tracking-wider">
                {getDayLabel(dateKey, currentDate)}
              </h3>
              <span
                className={`text-xs font-semibold ${
                  dayTotal.net >= 0 ? "text-success/60" : "text-danger/60"
                }`}
              >
                {dayTotal.net >= 0 ? "+" : ""}
                {fmtCurrency(dayTotal.net)}
              </span>
            </div>

            {/* Day's Transactions */}
            <div className="space-y-1.5">
              <AnimatePresence initial={false}>
                {items.map((t) => (
                  <motion.div
                    key={t._id}
                    layout
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20, height: 0, marginBottom: 0 }}
                    transition={{ duration: 0.25 }}
                    className="glass rounded-xl p-3.5 flex items-center gap-3 group"
                  >
                    {/* Category Icon */}
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 ${
                        t.type === "credit" ? "bg-success/10" : "bg-danger/10"
                      }`}
                    >
                      {CATEGORY_ICONS[t.category] || "📌"}
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {t.description}
                      </p>
                      <p className="text-xs text-white/30 mt-0.5 flex items-center gap-1 flex-wrap">
                        <span>{t.category}</span>
                        <span>·</span>
                        <span>{formatTime(t.createdAt)}</span>
                        {t.account && accountMap[t.account] && (
                          <>
                            <span>·</span>
                            <span className="inline-flex items-center gap-0.5 text-[10px] text-white/25">
                              {accountMap[t.account].icon}{" "}
                              {accountMap[t.account].name}
                            </span>
                          </>
                        )}
                      </p>
                    </div>

                    {/* Amount */}
                    <div className="text-right shrink-0">
                      <p
                        className={`text-sm font-bold flex items-center gap-1 ${
                          t.type === "credit" ? "text-success" : "text-danger"
                        }`}
                      >
                        {t.type === "credit" ? (
                          <HiArrowUp size={12} />
                        ) : (
                          <HiArrowDown size={12} />
                        )}
                        {fmtCurrency(t.amount)}
                      </p>
                    </div>

                    {/* Edit + Delete */}
                    <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                      {onEdit && (
                        <motion.button
                          onClick={() => onEdit(t)}
                          className="w-8 h-8 rounded-lg bg-white/0 hover:bg-gold/10 flex items-center justify-center text-white/20 hover:text-gold transition-all cursor-pointer border-0"
                          whileTap={{ scale: 0.85 }}
                          title="Edit transaction"
                        >
                          <HiOutlinePencil size={13} />
                        </motion.button>
                      )}
                      <motion.button
                        onClick={() => handleDelete(t._id)}
                        disabled={deletingId === t._id}
                        className="w-8 h-8 rounded-lg bg-white/0 hover:bg-danger/10 flex items-center justify-center text-white/20 hover:text-danger transition-all cursor-pointer border-0"
                        whileTap={{ scale: 0.85 }}
                        title="Delete transaction"
                      >
                        <HiOutlineTrash size={14} />
                      </motion.button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
