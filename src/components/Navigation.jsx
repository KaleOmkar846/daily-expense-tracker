import { motion } from "framer-motion";
import {
  HiOutlineHome,
  HiOutlineChartPie,
  HiOutlineCreditCard,
  HiOutlineCurrencyDollar,
  HiOutlineRefresh,
  HiOutlineLibrary,
} from "react-icons/hi";

const tabs = [
  { id: "dashboard", label: "Home", icon: HiOutlineHome },
  { id: "transactions", label: "Transactions", icon: HiOutlineCreditCard },
  { id: "accounts", label: "Accounts", icon: HiOutlineLibrary },
  { id: "analytics", label: "Analytics", icon: HiOutlineChartPie },
  { id: "budgets", label: "Budgets", icon: HiOutlineCurrencyDollar },
  { id: "recurring", label: "Recurring", icon: HiOutlineRefresh },
];

export default function Navigation({ activeTab, onTabChange }) {
  return (
    <>
      {/* Desktop top navigation */}
      <nav className="hidden lg:flex items-center gap-0.5 glass rounded-xl px-1.5 py-1 mb-5">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <motion.button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`relative flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer border-0 ${
                isActive ? "text-gold" : "text-white/35 hover:text-white/60"
              }`}
              whileTap={{ scale: 0.97 }}
            >
              {isActive && (
                <motion.div
                  layoutId="activeTabBg"
                  className="absolute inset-0 bg-gold/10 rounded-lg border border-gold/15"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <tab.icon size={15} className="relative z-10" />
              <span className="relative z-10">{tab.label}</span>
            </motion.button>
          );
        })}
      </nav>

      {/* Mobile bottom navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 lg:hidden bg-[#0a0a0f]/95 backdrop-blur-xl border-t border-white/5">
        <div className="flex items-center justify-around px-1 py-1">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <motion.button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`relative flex flex-col items-center gap-0.5 py-2 px-2 rounded-lg transition-colors cursor-pointer border-0 bg-transparent min-w-0 ${
                  isActive ? "text-gold" : "text-white/25"
                }`}
                whileTap={{ scale: 0.9 }}
              >
                <tab.icon size={18} />
                <span className="text-[9px] font-medium truncate">
                  {tab.label}
                </span>
                {isActive && (
                  <motion.div
                    layoutId="mobileActiveTab"
                    className="absolute -top-px left-1/2 -translate-x-1/2 w-6 h-0.5 bg-gold rounded-full"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
              </motion.button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
