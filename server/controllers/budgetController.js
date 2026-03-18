import Budget from "../models/Budget.js";
import Transaction from "../models/Transaction.js";
import User from "../models/User.js";

// Get all budgets for a month
export const getBudgets = async (req, res) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month) || now.getMonth() + 1;
    const year = parseInt(req.query.year) || now.getFullYear();

    const user = await User.findOne({ month, year });
    if (!user) {
      return res.json([]);
    }

    const budgets = await Budget.find({ user: user._id }).sort({ category: 1 });

    // Get actual spending per category
    const spending = await Transaction.aggregate([
      { $match: { user: user._id, type: "debit" } },
      {
        $group: {
          _id: "$category",
          spent: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
    ]);

    const spendingMap = {};
    spending.forEach((s) => {
      spendingMap[s._id] = { spent: s.spent, count: s.count };
    });

    // Merge budgets with actual spending
    const result = budgets.map((b) => ({
      _id: b._id,
      category: b.category,
      amount: b.amount,
      alertThreshold: b.alertThreshold,
      spent: spendingMap[b.category]?.spent || 0,
      transactionCount: spendingMap[b.category]?.count || 0,
      percentage: Math.round(
        ((spendingMap[b.category]?.spent || 0) / b.amount) * 100,
      ),
      isOverBudget: (spendingMap[b.category]?.spent || 0) > b.amount,
      isAlerted:
        ((spendingMap[b.category]?.spent || 0) / b.amount) * 100 >=
        b.alertThreshold,
    }));

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create or update a budget
export const upsertBudget = async (req, res) => {
  try {
    const {
      category,
      amount,
      alertThreshold,
      month: reqMonth,
      year: reqYear,
    } = req.body;

    if (!category || !amount || amount <= 0) {
      return res
        .status(400)
        .json({ message: "Category and valid amount are required" });
    }

    const now = new Date();
    const month = reqMonth || now.getMonth() + 1;
    const year = reqYear || now.getFullYear();

    let user = await User.findOne({ month, year });
    if (!user) {
      user = await User.create({ month, year, openingBalance: 0 });
    }

    const budget = await Budget.findOneAndUpdate(
      { user: user._id, category },
      {
        user: user._id,
        category,
        amount: Number(amount),
        alertThreshold: alertThreshold || 80,
      },
      { upsert: true, new: true, runValidators: true },
    );

    res.json(budget);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete a budget
export const deleteBudget = async (req, res) => {
  try {
    const budget = await Budget.findByIdAndDelete(req.params.id);
    if (!budget) {
      return res.status(404).json({ message: "Budget not found" });
    }
    res.json({ message: "Budget deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get budget summary (total budgeted vs total spent)
export const getBudgetSummary = async (req, res) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month) || now.getMonth() + 1;
    const year = parseInt(req.query.year) || now.getFullYear();

    const user = await User.findOne({ month, year });
    if (!user) {
      return res.json({ totalBudgeted: 0, totalSpent: 0, budgetCount: 0 });
    }

    const budgets = await Budget.find({ user: user._id });
    const totalBudgeted = budgets.reduce((sum, b) => sum + b.amount, 0);

    // Get spending only for budgeted categories
    const budgetedCategories = budgets.map((b) => b.category);
    const spending = await Transaction.aggregate([
      {
        $match: {
          user: user._id,
          type: "debit",
          category: { $in: budgetedCategories },
        },
      },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    res.json({
      totalBudgeted,
      totalSpent: spending[0]?.total || 0,
      budgetCount: budgets.length,
      percentage:
        totalBudgeted > 0
          ? Math.round(((spending[0]?.total || 0) / totalBudgeted) * 100)
          : 0,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
