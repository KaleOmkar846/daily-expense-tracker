import { useState } from "react";
import { useApp } from "./context/useApp.js";
import "./App.css";
import Header from "./components/Header.jsx";
import BalanceCard from "./components/BalanceCard.jsx";
import StatsRow from "./components/StatsRow.jsx";
import TransactionForm from "./components/TransactionForm.jsx";
import TransactionList from "./components/TransactionList.jsx";
import SetupModal from "./components/SetupModal.jsx";
import LoadingScreen from "./components/LoadingScreen.jsx";
import Navigation from "./components/Navigation.jsx";
import AnalyticsPanel from "./components/AnalyticsPanel.jsx";
import BudgetManager from "./components/BudgetManager.jsx";
import RecurringManager from "./components/RecurringManager.jsx";
import AccountManager from "./components/AccountManager.jsx";
import ExportButton from "./components/ExportButton.jsx";
import SearchFilter from "./components/SearchFilter.jsx";
import EditTransactionModal from "./components/EditTransactionModal.jsx";
import { motion, AnimatePresence } from "framer-motion";

function App() {
  const { loading, showSetup, filters, setFilters, transactions } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [editingTransaction, setEditingTransaction] = useState(null);

  if (loading) return <LoadingScreen />;

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Ambient background effects */}
      <div className="ambient-glow" />
      <div className="ambient-glow-2" />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24 lg:pb-6">
        {/* Header spans full width */}
        <Header />

        {/* Desktop Navigation */}
        <Navigation activeTab={activeTab} onTabChange={setActiveTab} />

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === "dashboard" && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {/* Two-column layout on desktop */}
              <div className="flex flex-col lg:flex-row gap-5">
                {/* Left Panel — Balance & Stats */}
                <motion.div
                  className="w-full lg:w-[360px] xl:w-[400px] lg:shrink-0"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.1 }}
                >
                  <div className="lg:sticky lg:top-6 space-y-3">
                    <BalanceCard />
                    <StatsRow />

                    {/* Quick Add — visible on desktop only */}
                    <motion.button
                      onClick={() => setShowForm(true)}
                      className="hidden lg:flex w-full py-3 rounded-xl bg-gradient-to-r from-gold to-gold-dark text-surface text-xs font-bold uppercase tracking-wider shadow-lg shadow-gold/15 items-center justify-center gap-2 cursor-pointer border-0 transition-all"
                      whileHover={{
                        scale: 1.01,
                        boxShadow: "0 0 25px rgba(212,168,67,0.25)",
                      }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <span className="text-base">+</span>
                      Add Transaction
                    </motion.button>
                  </div>
                </motion.div>

                {/* Right Panel — Recent Transactions */}
                <motion.div
                  className="flex-1 min-w-0"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.2 }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-xs font-semibold text-white/40 uppercase tracking-wider">
                      Recent Transactions
                    </h2>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-white/20">
                        {transactions.length} total
                      </span>
                      <ExportButton />
                    </div>
                  </div>
                  <TransactionList onEdit={setEditingTransaction} />
                </motion.div>
              </div>
            </motion.div>
          )}

          {activeTab === "transactions" && (
            <motion.div
              key="transactions"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold text-white/80">
                  All Transactions
                </h2>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-white/20">
                    {transactions.length} results
                  </span>
                  <ExportButton />
                </div>
              </div>
              <div className="space-y-3">
                <SearchFilter filters={filters} onFilterChange={setFilters} />
                <TransactionList onEdit={setEditingTransaction} />
              </div>
            </motion.div>
          )}

          {activeTab === "accounts" && (
            <motion.div
              key="accounts"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <AccountManager />
            </motion.div>
          )}

          {activeTab === "analytics" && (
            <motion.div
              key="analytics"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <AnalyticsPanel />
            </motion.div>
          )}

          {activeTab === "budgets" && (
            <motion.div
              key="budgets"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <BudgetManager />
            </motion.div>
          )}

          {activeTab === "recurring" && (
            <motion.div
              key="recurring"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <RecurringManager />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Floating Add Button — mobile only */}
      <motion.button
        onClick={() => setShowForm(true)}
        className="fixed bottom-20 right-5 w-13 h-13 rounded-full bg-gradient-to-br from-gold to-gold-dark text-surface font-bold text-xl shadow-lg shadow-gold/25 flex lg:hidden items-center justify-center cursor-pointer z-40 border-0"
        whileHover={{ scale: 1.1, boxShadow: "0 0 30px rgba(212,168,67,0.4)" }}
        whileTap={{ scale: 0.95 }}
      >
        +
      </motion.button>

      {/* Modals */}
      <AnimatePresence>{showSetup && <SetupModal />}</AnimatePresence>

      <AnimatePresence>
        {showForm && <TransactionForm onClose={() => setShowForm(false)} />}
      </AnimatePresence>

      <AnimatePresence>
        {editingTransaction && (
          <EditTransactionModal
            transaction={editingTransaction}
            onClose={() => setEditingTransaction(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
