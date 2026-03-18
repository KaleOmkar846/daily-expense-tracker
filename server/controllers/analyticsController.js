import Transaction from "../models/Transaction.js";
import User from "../models/User.js";

// Category breakdown for a given month
export const getCategoryBreakdown = async (req, res) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month) || now.getMonth() + 1;
    const year = parseInt(req.query.year) || now.getFullYear();

    const user = await User.findOne({ month, year });
    if (!user) {
      return res.json({ expenses: [], income: [] });
    }

    const expenses = await Transaction.aggregate([
      { $match: { user: user._id, type: "debit" } },
      {
        $group: {
          _id: "$category",
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
    ]);

    const income = await Transaction.aggregate([
      { $match: { user: user._id, type: "credit" } },
      {
        $group: {
          _id: "$category",
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
    ]);

    res.json({ expenses, income });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Daily spending trend for a given month
export const getDailyTrend = async (req, res) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month) || now.getMonth() + 1;
    const year = parseInt(req.query.year) || now.getFullYear();

    const user = await User.findOne({ month, year });
    if (!user) {
      return res.json([]);
    }

    const trend = await Transaction.aggregate([
      { $match: { user: user._id } },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
            type: "$type",
          },
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.date": 1 } },
    ]);

    // Reshape into { date, credit, debit } objects
    const dayMap = {};
    trend.forEach((item) => {
      const date = item._id.date;
      if (!dayMap[date]) dayMap[date] = { date, credit: 0, debit: 0, count: 0 };
      dayMap[date][item._id.type] = item.total;
      dayMap[date].count += item.count;
    });

    const result = Object.values(dayMap).sort((a, b) =>
      a.date.localeCompare(b.date),
    );

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Monthly comparison: current month vs previous month
export const getMonthlyComparison = async (req, res) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month) || now.getMonth() + 1;
    const year = parseInt(req.query.year) || now.getFullYear();

    // Previous month
    let prevMonth = month - 1;
    let prevYear = year;
    if (prevMonth === 0) {
      prevMonth = 12;
      prevYear = year - 1;
    }

    const currentUser = await User.findOne({ month, year });
    const prevUser = await User.findOne({ month: prevMonth, year: prevYear });

    const getStats = async (user) => {
      if (!user) return { credits: 0, debits: 0, transactions: 0, avgDaily: 0 };

      const result = await Transaction.aggregate([
        { $match: { user: user._id } },
        {
          $group: {
            _id: "$type",
            total: { $sum: "$amount" },
            count: { $sum: 1 },
          },
        },
      ]);

      const totals = { credit: 0, debit: 0, count: 0 };
      result.forEach((r) => {
        totals[r._id] = r.total;
        totals.count += r.count;
      });

      // Days in month
      const daysInMonth = new Date(user.year, user.month, 0).getDate();

      return {
        credits: totals.credit,
        debits: totals.debit,
        transactions: totals.count,
        avgDaily: totals.debit / daysInMonth,
        openingBalance: user.openingBalance,
      };
    };

    const current = await getStats(currentUser);
    const previous = await getStats(prevUser);

    // Calculate percentage changes
    const pctChange = (curr, prev) => {
      if (prev === 0) return curr > 0 ? 100 : 0;
      return ((curr - prev) / prev) * 100;
    };

    res.json({
      current: { month, year, ...current },
      previous: { month: prevMonth, year: prevYear, ...previous },
      changes: {
        credits: pctChange(current.credits, previous.credits),
        debits: pctChange(current.debits, previous.debits),
        transactions: pctChange(current.transactions, previous.transactions),
        avgDaily: pctChange(current.avgDaily, previous.avgDaily),
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Summary statistics
export const getSummaryStats = async (req, res) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month) || now.getMonth() + 1;
    const year = parseInt(req.query.year) || now.getFullYear();

    const user = await User.findOne({ month, year });
    if (!user) {
      return res.json({
        topCategory: null,
        savingsRate: 0,
        avgTransaction: 0,
        largestExpense: null,
        largestIncome: null,
        daysWithSpending: 0,
        streakDaysNoSpend: 0,
      });
    }

    // Top expense category
    const topCat = await Transaction.aggregate([
      { $match: { user: user._id, type: "debit" } },
      { $group: { _id: "$category", total: { $sum: "$amount" } } },
      { $sort: { total: -1 } },
      { $limit: 1 },
    ]);

    // Totals
    const totals = await Transaction.aggregate([
      { $match: { user: user._id } },
      {
        $group: {
          _id: "$type",
          total: { $sum: "$amount" },
          count: { $sum: 1 },
          avg: { $avg: "$amount" },
        },
      },
    ]);

    const stats = {
      credit: { total: 0, count: 0, avg: 0 },
      debit: { total: 0, count: 0, avg: 0 },
    };
    totals.forEach((t) => {
      stats[t._id] = { total: t.total, count: t.count, avg: t.avg };
    });

    const totalIncome = user.openingBalance + stats.credit.total;
    const savingsRate =
      totalIncome > 0
        ? ((totalIncome - stats.debit.total) / totalIncome) * 100
        : 0;

    // Largest single expense + income
    const largestExpense = await Transaction.findOne({
      user: user._id,
      type: "debit",
    })
      .sort({ amount: -1 })
      .limit(1);

    const largestIncome = await Transaction.findOne({
      user: user._id,
      type: "credit",
    })
      .sort({ amount: -1 })
      .limit(1);

    // Unique days with spending
    const daysWithSpending = await Transaction.aggregate([
      { $match: { user: user._id, type: "debit" } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
        },
      },
      { $count: "days" },
    ]);

    res.json({
      topCategory: topCat[0] || null,
      savingsRate: Math.round(savingsRate * 100) / 100,
      avgExpense: Math.round(stats.debit.avg * 100) / 100 || 0,
      avgIncome: Math.round(stats.credit.avg * 100) / 100 || 0,
      totalTransactions: stats.credit.count + stats.debit.count,
      largestExpense: largestExpense
        ? {
            description: largestExpense.description,
            amount: largestExpense.amount,
            category: largestExpense.category,
          }
        : null,
      largestIncome: largestIncome
        ? {
            description: largestIncome.description,
            amount: largestIncome.amount,
            category: largestIncome.category,
          }
        : null,
      daysWithSpending: daysWithSpending[0]?.days || 0,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
