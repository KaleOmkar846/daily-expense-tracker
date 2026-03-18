import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
} from "recharts";
import { useApp } from "../context/useApp.js";
import {
  CATEGORY_COLORS,
  CATEGORY_ICONS,
  formatCurrency,
  SHORT_MONTHS,
} from "../utils/constants.js";
import {
  HiTrendingUp,
  HiTrendingDown,
  HiOutlineChartPie,
  HiOutlineChartBar,
  HiArrowUp,
  HiArrowDown,
} from "react-icons/hi";

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="glass-strong rounded-lg p-3 text-xs">
        <p className="text-white/60 mb-1">{label}</p>
        {payload.map((entry, i) => (
          <p key={i} className="font-semibold" style={{ color: entry.color }}>
            {entry.name}: {formatCurrency(entry.value)}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function AnalyticsPanel() {
  const { selectedMonth, selectedYear } = useApp();
  const [categories, setCategories] = useState({ expenses: [], income: [] });
  const [dailyTrend, setDailyTrend] = useState([]);
  const [comparison, setComparison] = useState(null);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chartView, setChartView] = useState("expenses"); // expenses | income

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      try {
        const params = `month=${selectedMonth}&year=${selectedYear}`;
        const [catRes, trendRes, compRes, sumRes] = await Promise.all([
          axios.get(`/api/analytics/categories?${params}`),
          axios.get(`/api/analytics/daily-trend?${params}`),
          axios.get(`/api/analytics/comparison?${params}`),
          axios.get(`/api/analytics/summary?${params}`),
        ]);
        setCategories(catRes.data);
        setDailyTrend(
          trendRes.data.map((d) => ({
            ...d,
            day: parseInt(d.date.split("-")[2]),
            label: `${parseInt(d.date.split("-")[2])} ${SHORT_MONTHS[parseInt(d.date.split("-")[1]) - 1]}`,
          })),
        );
        setComparison(compRes.data);
        setSummary(sumRes.data);
      } catch {
        // fail silently
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, [selectedMonth, selectedYear]);

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="glass rounded-2xl p-6 animate-pulse h-48" />
        ))}
      </div>
    );
  }

  const chartData =
    chartView === "expenses" ? categories.expenses : categories.income;
  const totalAmount = chartData.reduce((sum, c) => sum + c.total, 0);

  return (
    <div className="space-y-5">
      {/* Summary Stats Grid */}
      {summary && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-3"
        >
          <div className="glass rounded-xl p-4">
            <p className="text-xs text-white/40 mb-1">Savings Rate</p>
            <p
              className={`text-xl font-bold ${summary.savingsRate >= 0 ? "text-success" : "text-danger"}`}
            >
              {summary.savingsRate.toFixed(1)}%
            </p>
          </div>

          <div className="glass rounded-xl p-4">
            <p className="text-xs text-white/40 mb-1">Avg Expense</p>
            <p className="text-xl font-bold text-white">
              {formatCurrency(summary.avgExpense)}
            </p>
          </div>

          <div className="glass rounded-xl p-4">
            <p className="text-xs text-white/40 mb-1">Transactions</p>
            <p className="text-xl font-bold text-white">
              {summary.totalTransactions}
            </p>
          </div>

          <div className="glass rounded-xl p-4">
            <p className="text-xs text-white/40 mb-1">Active Days</p>
            <p className="text-xl font-bold text-white">
              {summary.daysWithSpending}
            </p>
          </div>
        </motion.div>
      )}

      {/* Monthly Comparison */}
      {comparison && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass rounded-2xl p-5"
        >
          <h3 className="text-sm font-semibold text-white/60 uppercase tracking-wider mb-4 flex items-center gap-2">
            <HiTrendingUp size={16} />
            Month over Month
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              {
                label: "Income",
                value: comparison.current.credits,
                change: comparison.changes.credits,
                icon: HiArrowUp,
              },
              {
                label: "Expenses",
                value: comparison.current.debits,
                change: comparison.changes.debits,
                icon: HiArrowDown,
                invertColor: true,
              },
              {
                label: "Transactions",
                value: comparison.current.transactions,
                change: comparison.changes.transactions,
                isCount: true,
              },
              {
                label: "Daily Avg",
                value: comparison.current.avgDaily,
                change: comparison.changes.avgDaily,
                invertColor: true,
              },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-xs text-white/40 mb-1">{stat.label}</p>
                <p className="text-lg font-bold text-white">
                  {stat.isCount ? stat.value : formatCurrency(stat.value)}
                </p>
                <div
                  className={`flex items-center gap-1 text-xs font-medium ${
                    stat.change === 0
                      ? "text-white/30"
                      : stat.invertColor
                        ? stat.change > 0
                          ? "text-danger"
                          : "text-success"
                        : stat.change > 0
                          ? "text-success"
                          : "text-danger"
                  }`}
                >
                  {stat.change > 0 ? (
                    <HiTrendingUp size={12} />
                  ) : stat.change < 0 ? (
                    <HiTrendingDown size={12} />
                  ) : null}
                  {stat.change !== 0 && (
                    <span>
                      {stat.change > 0 ? "+" : ""}
                      {stat.change.toFixed(1)}%
                    </span>
                  )}
                  {stat.change === 0 && <span>—</span>}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Daily Trend Chart */}
      {dailyTrend.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="glass rounded-2xl p-5"
        >
          <h3 className="text-sm font-semibold text-white/60 uppercase tracking-wider mb-4 flex items-center gap-2">
            <HiOutlineChartBar size={16} />
            Daily Spending
          </h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyTrend}>
                <defs>
                  <linearGradient id="creditGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00e5a0" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#00e5a0" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="debitGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ff4d6a" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ff4d6a" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255,255,255,0.05)"
                />
                <XAxis
                  dataKey="day"
                  tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11 }}
                  axisLine={{ stroke: "rgba(255,255,255,0.05)" }}
                />
                <YAxis
                  tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11 }}
                  axisLine={{ stroke: "rgba(255,255,255,0.05)" }}
                  tickFormatter={(v) =>
                    `₹${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`
                  }
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="credit"
                  name="Income"
                  stroke="#00e5a0"
                  fill="url(#creditGrad)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="debit"
                  name="Expenses"
                  stroke="#ff4d6a"
                  fill="url(#debitGrad)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      )}

      {/* Category Breakdown */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass rounded-2xl p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-white/60 uppercase tracking-wider flex items-center gap-2">
            <HiOutlineChartPie size={16} />
            Category Breakdown
          </h3>
          <div className="flex gap-1">
            <button
              onClick={() => setChartView("expenses")}
              className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer border-0 transition-colors ${
                chartView === "expenses"
                  ? "bg-danger/15 text-danger"
                  : "bg-white/5 text-white/40 hover:text-white/60"
              }`}
            >
              Expenses
            </button>
            <button
              onClick={() => setChartView("income")}
              className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer border-0 transition-colors ${
                chartView === "income"
                  ? "bg-success/15 text-success"
                  : "bg-white/5 text-white/40 hover:text-white/60"
              }`}
            >
              Income
            </button>
          </div>
        </div>

        {chartData.length > 0 ? (
          <div className="flex flex-col sm:flex-row gap-6 items-center">
            {/* Pie Chart */}
            <div className="w-48 h-48 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={2}
                    dataKey="total"
                    nameKey="_id"
                  >
                    {chartData.map((entry, i) => (
                      <Cell
                        key={i}
                        fill={CATEGORY_COLORS[entry._id] || "#78909C"}
                        stroke="transparent"
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    content={({ payload }) => {
                      if (payload?.length) {
                        const d = payload[0].payload;
                        return (
                          <div className="glass-strong rounded-lg p-2.5 text-xs">
                            <p className="text-white font-semibold">
                              {d._id}: {formatCurrency(d.total)}
                            </p>
                            <p className="text-white/40">
                              {d.count} transactions
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Category Legend */}
            <div className="flex-1 w-full space-y-2">
              {chartData.map((cat) => {
                const pct =
                  totalAmount > 0
                    ? ((cat.total / totalAmount) * 100).toFixed(1)
                    : 0;
                return (
                  <div key={cat._id} className="flex items-center gap-3">
                    <div
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{
                        backgroundColor: CATEGORY_COLORS[cat._id] || "#78909C",
                      }}
                    />
                    <span className="text-sm text-white/70 flex-1 min-w-0 truncate">
                      {CATEGORY_ICONS[cat._id]} {cat._id}
                    </span>
                    <span className="text-xs text-white/40">{pct}%</span>
                    <span className="text-sm font-semibold text-white min-w-[80px] text-right">
                      {formatCurrency(cat.total)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <p className="text-center text-white/20 text-sm py-8">
            No {chartView} data this month
          </p>
        )}
      </motion.div>

      {/* Highlights */}
      {summary && (summary.largestExpense || summary.largestIncome) && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
          {summary.largestExpense && (
            <div className="glass rounded-xl p-4 border-l-2 border-danger/40">
              <p className="text-xs text-white/40 mb-1">Largest Expense</p>
              <p className="text-lg font-bold text-danger">
                {formatCurrency(summary.largestExpense.amount)}
              </p>
              <p className="text-xs text-white/50 mt-0.5 truncate">
                {summary.largestExpense.description} ·{" "}
                {summary.largestExpense.category}
              </p>
            </div>
          )}
          {summary.largestIncome && (
            <div className="glass rounded-xl p-4 border-l-2 border-success/40">
              <p className="text-xs text-white/40 mb-1">Largest Income</p>
              <p className="text-lg font-bold text-success">
                {formatCurrency(summary.largestIncome.amount)}
              </p>
              <p className="text-xs text-white/50 mt-0.5 truncate">
                {summary.largestIncome.description} ·{" "}
                {summary.largestIncome.category}
              </p>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
