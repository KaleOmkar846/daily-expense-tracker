import { motion } from "framer-motion";
import { useApp } from "../context/useApp.js";
import { MONTH_NAMES } from "../utils/constants.js";
import {
  HiOutlineRefresh,
  HiChevronLeft,
  HiChevronRight,
} from "react-icons/hi";

export default function Header() {
  const {
    refreshData,
    selectedMonth,
    selectedYear,
    isCurrentMonth,
    goToPrevMonth,
    goToNextMonth,
    goToCurrentMonth,
  } = useApp();

  return (
    <motion.header
      className="py-5 pb-4"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Title + Month Nav in one row */}
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-bold text-white tracking-tight">
          <span className="text-gold">D</span>aily{" "}
          <span className="text-gold">E</span>xpense
        </h1>

        {/* Month Navigation — compact */}
        <div className="flex items-center gap-1">
          <motion.button
            onClick={goToPrevMonth}
            className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/40 hover:text-white transition-all cursor-pointer border-0"
            whileTap={{ scale: 0.85 }}
          >
            <HiChevronLeft size={16} />
          </motion.button>

          <motion.button
            onClick={goToCurrentMonth}
            className="px-3 py-1.5 rounded-lg bg-white/5 cursor-pointer border-0 hover:bg-white/8 transition-all"
            whileTap={{ scale: 0.97 }}
            title="Go to current month"
          >
            <span className="text-xs font-semibold text-white/80">
              {MONTH_NAMES[selectedMonth - 1].slice(0, 3)} {selectedYear}
            </span>
            {!isCurrentMonth && (
              <motion.span
                className="block text-[9px] text-gold/50 text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                tap for today
              </motion.span>
            )}
          </motion.button>

          <motion.button
            onClick={goToNextMonth}
            disabled={isCurrentMonth}
            className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all cursor-pointer border-0 ${
              isCurrentMonth
                ? "bg-white/3 text-white/10 cursor-not-allowed"
                : "bg-white/5 hover:bg-white/10 text-white/40 hover:text-white"
            }`}
            whileTap={isCurrentMonth ? {} : { scale: 0.85 }}
          >
            <HiChevronRight size={16} />
          </motion.button>

          <motion.button
            onClick={refreshData}
            className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center text-white/30 hover:text-gold transition-colors cursor-pointer border-0 ml-1"
            whileHover={{ rotate: 180 }}
            whileTap={{ scale: 0.9 }}
            transition={{ duration: 0.4 }}
            title="Refresh"
          >
            <HiOutlineRefresh size={14} />
          </motion.button>
        </div>
      </div>
    </motion.header>
  );
}
