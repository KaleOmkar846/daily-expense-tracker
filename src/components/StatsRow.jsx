import { useApp } from "../context/useApp.js";
import { formatCurrency } from "../utils/constants.js";
import { HiOutlineCalendar, HiOutlineTrendingUp } from "react-icons/hi";

export default function StatsRow() {
  const {
    accountTotals,
    transactions,
    currentDate,
    selectedMonth,
    selectedYear,
  } = useApp();

  const { totalDebits } = accountTotals;

  // Calculate daily average for debits
  const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
  const isCurrentMonthNow =
    selectedMonth === currentDate.getMonth() + 1 &&
    selectedYear === currentDate.getFullYear();
  const daysSoFar = isCurrentMonthNow ? currentDate.getDate() : daysInMonth;
  const dailyAvg = daysSoFar > 0 ? totalDebits / daysSoFar : 0;

  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="glass rounded-xl px-4 py-3 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gold/8 flex items-center justify-center">
          <HiOutlineCalendar className="text-gold/70" size={15} />
        </div>
        <div>
          <p className="text-[10px] text-white/30 uppercase tracking-wider">
            Daily Avg
          </p>
          <p className="text-sm font-bold text-white/80">
            {formatCurrency(dailyAvg)}
          </p>
        </div>
      </div>

      <div className="glass rounded-xl px-4 py-3 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gold/8 flex items-center justify-center">
          <HiOutlineTrendingUp className="text-gold/70" size={15} />
        </div>
        <div>
          <p className="text-[10px] text-white/30 uppercase tracking-wider">
            Transactions
          </p>
          <p className="text-sm font-bold text-white/80">
            {transactions.length}
          </p>
        </div>
      </div>
    </div>
  );
}
