import { motion } from "framer-motion";
import { useApp } from "../context/useApp.js";
import {
  formatCurrencyFull,
  formatCurrency,
  ACCOUNT_TYPE_MAP,
} from "../utils/constants.js";
import {
  HiArrowUp,
  HiArrowDown,
  HiOutlineEye,
  HiOutlineEyeOff,
} from "react-icons/hi";
import { useState } from "react";

export default function BalanceCard() {
  const { accountTotals, accounts, selectedAccount, setSelectedAccount } =
    useApp();
  const [hidden, setHidden] = useState(false);

  const { totalBalance, totalCredits, totalDebits, totalOpening } =
    accountTotals;
  const isNegative = totalBalance < 0;

  // Selected account info
  const activeAccount =
    selectedAccount !== "all"
      ? accounts.find((a) => a._id === selectedAccount)
      : null;

  return (
    <div className="glass-gold rounded-2xl overflow-hidden">
      {/* Main Balance Section */}
      <div className="p-5 pb-4">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[11px] text-white/40 uppercase tracking-widest font-medium">
            {activeAccount ? activeAccount.name : "Total Balance"}
          </span>
          <div className="flex items-center gap-2">
            <motion.button
              onClick={() => setHidden(!hidden)}
              className="flex items-center justify-center text-white/25 hover:text-white/50 transition-colors cursor-pointer bg-transparent border-0 p-1"
              whileTap={{ scale: 0.9 }}
            >
              {hidden ? (
                <HiOutlineEyeOff size={14} />
              ) : (
                <HiOutlineEye size={14} />
              )}
            </motion.button>
            {activeAccount && (
              <span
                className="text-[10px] font-medium px-2 py-0.5 rounded-md"
                style={{
                  backgroundColor: `${activeAccount.color}15`,
                  color: activeAccount.color,
                }}
              >
                {ACCOUNT_TYPE_MAP[activeAccount.type]?.label ||
                  activeAccount.type}
              </span>
            )}
          </div>
        </div>

        {/* Balance Amount */}
        <motion.div
          key={totalBalance}
          initial={{ scale: 0.95, opacity: 0.5 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
        >
          <h2
            className={`text-3xl font-extrabold tracking-tight ${
              isNegative ? "text-danger" : "text-white"
            }`}
          >
            {hidden ? "₹ ••••••" : formatCurrencyFull(totalBalance)}
          </h2>
        </motion.div>

        {/* Opening balance info */}
        <p className="text-[10px] text-white/25 mt-1">
          Opening: {hidden ? "••••" : formatCurrency(totalOpening)}
        </p>

        {/* Income / Expense Row */}
        <div className="flex items-center gap-4 mt-4">
          <div className="flex items-center gap-2 flex-1">
            <div className="w-7 h-7 rounded-lg bg-success/10 flex items-center justify-center">
              <HiArrowUp className="text-success" size={13} />
            </div>
            <div>
              <p className="text-[10px] text-white/30 leading-none">Income</p>
              <p className="text-sm font-bold text-success mt-0.5">
                {hidden ? "••••" : formatCurrency(totalCredits)}
              </p>
            </div>
          </div>
          <div className="w-px h-8 bg-white/5" />
          <div className="flex items-center gap-2 flex-1">
            <div className="w-7 h-7 rounded-lg bg-danger/10 flex items-center justify-center">
              <HiArrowDown className="text-danger" size={13} />
            </div>
            <div>
              <p className="text-[10px] text-white/30 leading-none">Expenses</p>
              <p className="text-sm font-bold text-danger mt-0.5">
                {hidden ? "••••" : formatCurrency(totalDebits)}
              </p>
            </div>
          </div>
        </div>

        {/* Spending progress */}
        {totalCredits + totalOpening > 0 && (
          <div className="mt-3 flex items-center gap-2">
            <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
              <motion.div
                className={`h-full rounded-full ${
                  totalDebits > totalCredits + totalOpening
                    ? "bg-danger"
                    : "bg-success/60"
                }`}
                initial={{ width: 0 }}
                animate={{
                  width: `${Math.min(
                    (totalDebits / (totalCredits + totalOpening)) * 100,
                    100,
                  )}%`,
                }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              />
            </div>
            <span className="text-[10px] text-white/25 tabular-nums">
              {Math.round((totalDebits / (totalCredits + totalOpening)) * 100)}%
              spent
            </span>
          </div>
        )}
      </div>

      {/* Account quick filter */}
      {accounts.length > 0 && (
        <div className="px-4 pb-4">
          <div className="h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent mb-3" />
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            <button
              onClick={() => setSelectedAccount("all")}
              className={`shrink-0 px-3 py-1.5 rounded-lg text-[11px] font-medium transition-all cursor-pointer border-0 ${
                selectedAccount === "all"
                  ? "bg-gold/15 text-gold shadow-sm"
                  : "bg-white/4 text-white/30 hover:text-white/50 hover:bg-white/6"
              }`}
            >
              All
            </button>
            {accounts.map((acc) => (
              <button
                key={acc._id}
                onClick={() => setSelectedAccount(acc._id)}
                className={`shrink-0 px-3 py-1.5 rounded-lg text-[11px] font-medium flex items-center gap-1.5 transition-all cursor-pointer border-0 ${
                  selectedAccount === acc._id
                    ? "bg-gold/15 text-gold shadow-sm"
                    : "bg-white/4 text-white/30 hover:text-white/50 hover:bg-white/6"
                }`}
              >
                <span className="text-xs">{acc.icon}</span>
                {acc.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
