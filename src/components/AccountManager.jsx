import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "../context/useApp.js";
import {
  ACCOUNT_TYPES,
  ACCOUNT_TYPE_MAP,
  formatCurrency,
  formatCurrencyFull,
} from "../utils/constants.js";
import axios from "axios";
import toast from "react-hot-toast";
import {
  HiPlus,
  HiX,
  HiOutlineSwitchHorizontal,
  HiOutlineTrash,
  HiOutlineStar,
  HiOutlineDotsVertical,
  HiOutlinePencil,
} from "react-icons/hi";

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

function AccountCard({ account, onSetDefault, onDelete, onEditBalance }) {
  const [showMenu, setShowMenu] = useState(false);
  const typeInfo = ACCOUNT_TYPE_MAP[account.type] || {};

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-xl p-4 relative group"
    >
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0"
          style={{ backgroundColor: `${account.color}12` }}
        >
          {account.icon || typeInfo.icon || "💵"}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-white truncate">
              {account.name}
            </h3>
            {account.isDefault && (
              <span className="text-[8px] uppercase tracking-wider font-bold text-gold bg-gold/10 px-1.5 py-0.5 rounded">
                Default
              </span>
            )}
          </div>
          <p className="text-[10px] text-white/30 mt-0.5">
            {typeInfo.label || account.type}
          </p>
        </div>

        {/* Balance */}
        <div className="text-right shrink-0">
          <p
            className={`text-base font-bold tabular-nums ${account.currentBalance < 0 ? "text-danger" : "text-white"}`}
          >
            {formatCurrencyFull(account.currentBalance)}
          </p>
          <button
            onClick={() => onEditBalance(account)}
            className="text-[10px] text-white/20 hover:text-gold/60 mt-0.5 cursor-pointer bg-transparent border-0 flex items-center gap-0.5 ml-auto transition-colors"
          >
            <HiOutlinePencil size={8} />
            Opening: {formatCurrency(account.openingBalance)}
          </button>
        </div>

        {/* Menu */}
        <div className="relative">
          <motion.button
            onClick={() => setShowMenu(!showMenu)}
            className="w-6 h-6 rounded-md flex items-center justify-center text-white/15 hover:text-white/50 hover:bg-white/5 transition-all cursor-pointer border-0 bg-transparent opacity-0 group-hover:opacity-100"
            whileTap={{ scale: 0.9 }}
          >
            <HiOutlineDotsVertical size={13} />
          </motion.button>

          <AnimatePresence>
            {showMenu && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setShowMenu(false)}
                />
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="absolute right-0 top-7 z-40 glass-strong rounded-lg py-1 min-w-[140px] shadow-xl"
                >
                  {!account.isDefault && (
                    <button
                      onClick={() => {
                        onSetDefault(account._id);
                        setShowMenu(false);
                      }}
                      className="w-full px-3 py-2 text-xs text-white/50 hover:text-gold hover:bg-white/5 flex items-center gap-2 transition-colors cursor-pointer border-0 bg-transparent text-left"
                    >
                      <HiOutlineStar size={12} />
                      Set as default
                    </button>
                  )}
                  <button
                    onClick={() => {
                      onEditBalance(account);
                      setShowMenu(false);
                    }}
                    className="w-full px-3 py-2 text-xs text-white/50 hover:text-gold hover:bg-white/5 flex items-center gap-2 transition-colors cursor-pointer border-0 bg-transparent text-left"
                  >
                    <HiOutlinePencil size={12} />
                    Edit opening balance
                  </button>
                  {!account.isDefault && (
                    <button
                      onClick={() => {
                        onDelete(account._id);
                        setShowMenu(false);
                      }}
                      className="w-full px-3 py-2 text-xs text-white/50 hover:text-danger hover:bg-white/5 flex items-center gap-2 transition-colors cursor-pointer border-0 bg-transparent text-left"
                    >
                      <HiOutlineTrash size={12} />
                      Delete
                    </button>
                  )}
                  {account.isDefault && (
                    <p className="px-3 py-1.5 text-[10px] text-white/20">
                      Default account can't be deleted
                    </p>
                  )}
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Mini stats row */}
      <div className="flex gap-4 mt-3 pt-3 border-t border-white/5">
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] text-white/25">Income</span>
          <span className="text-xs font-semibold text-success tabular-nums">
            {formatCurrency(account.totalCredits)}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] text-white/25">Expense</span>
          <span className="text-xs font-semibold text-danger tabular-nums">
            {formatCurrency(account.totalDebits)}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

function EditBalanceModal({ account, onClose, onSaved }) {
  const [openingBalance, setOpeningBalance] = useState(
    account.openingBalance?.toString() || "0",
  );
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await axios.put(`/api/accounts/${account._id}`, {
        openingBalance: parseFloat(openingBalance) || 0,
      });
      toast.success(`Opening balance updated for ${account.name}`);
      onSaved();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update");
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
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div
        className="relative glass-strong rounded-2xl w-full max-w-xs p-5"
        variants={modal}
      >
        <button
          onClick={onClose}
          className="absolute top-3 right-3 w-7 h-7 rounded-full bg-white/5 flex items-center justify-center text-white/40 hover:text-white transition-colors cursor-pointer border-0"
        >
          <HiX size={14} />
        </button>

        <div className="flex items-center gap-2 mb-4">
          <span className="text-xl">{account.icon}</span>
          <div>
            <h3 className="text-sm font-bold text-white">{account.name}</h3>
            <p className="text-[10px] text-white/30">Edit opening balance</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="relative mb-4">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gold font-semibold">
              ₹
            </span>
            <input
              type="number"
              value={openingBalance}
              onChange={(e) => setOpeningBalance(e.target.value)}
              placeholder="0.00"
              min="0"
              step="0.01"
              autoFocus
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-8 pr-4 py-3 text-white text-lg font-bold text-center placeholder-white/20 focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all"
            />
          </div>
          <motion.button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-gold to-gold-dark text-surface text-xs font-bold uppercase tracking-wider shadow-lg shadow-gold/20 disabled:opacity-30 cursor-pointer border-0 transition-all"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
          >
            {submitting ? "Saving..." : "Save"}
          </motion.button>
        </form>
      </motion.div>
    </motion.div>
  );
}

function AddAccountModal({ onClose, onCreated }) {
  const { selectedMonth, selectedYear } = useApp();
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
      toast.success("Account created!");
      onCreated();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create account");
    } finally {
      setSubmitting(false);
    }
  };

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

        <h2 className="text-lg font-bold text-white mb-5">New Account</h2>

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
              placeholder="e.g. HDFC Savings"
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
                  className={`px-3 py-2.5 rounded-xl text-xs font-medium flex flex-col items-center gap-1.5 transition-all cursor-pointer border-0 ${
                    type === t.value
                      ? "bg-gold/15 text-gold border border-gold/30"
                      : "bg-white/5 text-white/40 hover:bg-white/8"
                  }`}
                >
                  <span className="text-lg">{t.icon}</span>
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
            <input
              type="number"
              value={openingBalance}
              onChange={(e) => setOpeningBalance(e.target.value)}
              placeholder="0.00"
              min="0"
              step="0.01"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-lg font-semibold placeholder-white/20 focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all"
            />
          </div>

          <motion.button
            type="submit"
            disabled={submitting || !name.trim()}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-gold to-gold-dark text-surface text-sm font-bold uppercase tracking-wider shadow-lg shadow-gold/20 disabled:opacity-30 cursor-pointer border-0 transition-all"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
          >
            {submitting ? "Creating..." : "Create Account"}
          </motion.button>
        </form>
      </motion.div>
    </motion.div>
  );
}

function TransferModal({ accounts, onClose, onTransferred }) {
  const { selectedMonth, selectedYear } = useApp();
  const [fromId, setFromId] = useState(accounts[0]?._id || "");
  const [toId, setToId] = useState(accounts[1]?._id || "");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fromId || !toId || !amount) return;
    setSubmitting(true);
    try {
      await axios.post("/api/accounts/transfer", {
        fromAccountId: fromId,
        toAccountId: toId,
        amount: parseFloat(amount),
        description,
        month: selectedMonth,
        year: selectedYear,
      });
      toast.success("Transfer completed!");
      onTransferred();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Transfer failed");
    } finally {
      setSubmitting(false);
    }
  };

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

        <h2 className="text-lg font-bold text-white mb-5">
          Transfer Between Accounts
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* From */}
          <div>
            <label className="text-xs text-white/40 uppercase tracking-wider mb-1.5 block">
              From Account
            </label>
            <select
              value={fromId}
              onChange={(e) => setFromId(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all"
              style={{ colorScheme: "dark" }}
            >
              {accounts.map((a) => (
                <option key={a._id} value={a._id}>
                  {a.icon} {a.name} ({formatCurrency(a.currentBalance)})
                </option>
              ))}
            </select>
          </div>

          {/* Swap indicator */}
          <div className="flex justify-center">
            <div className="w-8 h-8 rounded-full bg-gold/10 flex items-center justify-center text-gold">
              <HiOutlineSwitchHorizontal size={16} className="rotate-90" />
            </div>
          </div>

          {/* To */}
          <div>
            <label className="text-xs text-white/40 uppercase tracking-wider mb-1.5 block">
              To Account
            </label>
            <select
              value={toId}
              onChange={(e) => setToId(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all"
              style={{ colorScheme: "dark" }}
            >
              {accounts
                .filter((a) => a._id !== fromId)
                .map((a) => (
                  <option key={a._id} value={a._id}>
                    {a.icon} {a.name} ({formatCurrency(a.currentBalance)})
                  </option>
                ))}
            </select>
          </div>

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
              Description (optional)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Savings deposit"
              maxLength={200}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all"
            />
          </div>

          <motion.button
            type="submit"
            disabled={submitting || !amount || fromId === toId}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-gold to-gold-dark text-surface text-sm font-bold uppercase tracking-wider shadow-lg shadow-gold/20 disabled:opacity-30 cursor-pointer border-0 transition-all"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
          >
            {submitting ? "Transferring..." : "Transfer"}
          </motion.button>
        </form>
      </motion.div>
    </motion.div>
  );
}

export default function AccountManager() {
  const { accounts, refreshAccounts, refreshData } = useApp();
  const [showAdd, setShowAdd] = useState(false);
  const [showTransfer, setShowTransfer] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);

  const totalBalance = accounts.reduce(
    (sum, a) => sum + (a.currentBalance || 0),
    0,
  );
  const totalOpening = accounts.reduce(
    (sum, a) => sum + (a.openingBalance || 0),
    0,
  );

  const handleSetDefault = async (id) => {
    try {
      await axios.put(`/api/accounts/${id}/default`);
      toast.success("Default account updated");
      refreshAccounts();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update");
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/accounts/${id}`);
      toast.success("Account removed");
      refreshAccounts();
      refreshData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete");
    }
  };

  const handleCreated = () => {
    refreshAccounts();
  };

  const handleTransferred = () => {
    refreshAccounts();
    refreshData();
  };

  const handleBalanceSaved = () => {
    refreshAccounts();
    refreshData();
  };

  return (
    <div className="space-y-4">
      {/* Net Worth Card */}
      <div className="glass-gold rounded-2xl p-5">
        <div className="flex items-center justify-between mb-1">
          <p className="text-[11px] text-white/35 uppercase tracking-widest font-medium">
            Net Worth
          </p>
          <span className="text-[10px] text-white/20">
            {accounts.length} account{accounts.length !== 1 ? "s" : ""}
          </span>
        </div>
        <motion.p
          key={totalBalance}
          initial={{ scale: 0.95, opacity: 0.5 }}
          animate={{ scale: 1, opacity: 1 }}
          className={`text-2xl font-extrabold ${totalBalance < 0 ? "text-danger" : "text-white"}`}
        >
          {formatCurrencyFull(totalBalance)}
        </motion.p>
        <p className="text-[10px] text-white/20 mt-0.5">
          Total opening: {formatCurrency(totalOpening)}
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2">
        <motion.button
          onClick={() => setShowAdd(true)}
          className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-gold to-gold-dark text-surface text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer border-0 shadow-lg shadow-gold/15"
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
        >
          <HiPlus size={13} />
          Add Account
        </motion.button>
        {accounts.length >= 2 && (
          <motion.button
            onClick={() => setShowTransfer(true)}
            className="flex-1 py-2.5 rounded-xl glass text-white/50 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer border-0 hover:text-gold transition-colors"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
          >
            <HiOutlineSwitchHorizontal size={13} />
            Transfer
          </motion.button>
        )}
      </div>

      {/* Account List */}
      {accounts.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center">
          <p className="text-3xl mb-3">🏦</p>
          <p className="text-white/30 text-sm">No accounts yet</p>
          <p className="text-white/15 text-xs mt-1">
            Create your first account to start tracking
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {accounts.map((account) => (
            <AccountCard
              key={account._id}
              account={account}
              onSetDefault={handleSetDefault}
              onDelete={handleDelete}
              onEditBalance={setEditingAccount}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      <AnimatePresence>
        {showAdd && (
          <AddAccountModal
            onClose={() => setShowAdd(false)}
            onCreated={handleCreated}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showTransfer && (
          <TransferModal
            accounts={accounts}
            onClose={() => setShowTransfer(false)}
            onTransferred={handleTransferred}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {editingAccount && (
          <EditBalanceModal
            account={editingAccount}
            onClose={() => setEditingAccount(null)}
            onSaved={handleBalanceSaved}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
