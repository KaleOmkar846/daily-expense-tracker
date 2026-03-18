import Transaction from "../models/Transaction.js";
import User from "../models/User.js";
import Account from "../models/Account.js";

export const getTransactions = async (req, res) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month) || now.getMonth() + 1;
    const year = parseInt(req.query.year) || now.getFullYear();
    const {
      search,
      category,
      type: txType,
      sortBy,
      account: accountId,
    } = req.query;

    const user = await User.findOne({ month, year });
    if (!user) {
      return res.json([]);
    }

    const filter = { user: user._id };

    // Apply search filter
    if (search) {
      filter.description = { $regex: search, $options: "i" };
    }

    // Apply category filter
    if (category && category !== "All") {
      filter.category = category;
    }

    // Apply type filter
    if (txType && txType !== "all") {
      filter.type = txType;
    }

    // Apply account filter
    if (accountId && accountId !== "all") {
      try {
        const { Types } = await import("mongoose");
        if (Types.ObjectId.isValid(accountId)) {
          filter.account = new Types.ObjectId(accountId);
        }
      } catch (err) {
        // Invalid account ID format, skip filter
        console.warn("Invalid account ID:", accountId);
      }
    }

    // Sort options
    let sortOption = { date: -1, createdAt: -1 };
    if (sortBy === "amount-high") sortOption = { amount: -1 };
    else if (sortBy === "amount-low") sortOption = { amount: 1 };
    else if (sortBy === "oldest") sortOption = { date: 1, createdAt: 1 };

    const transactions = await Transaction.find(filter).sort(sortOption);

    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addTransaction = async (req, res) => {
  try {
    const {
      type,
      amount,
      description,
      category,
      date,
      notes,
      account: accountId,
    } = req.body;

    if (!type || !amount || !description || !category) {
      return res.status(400).json({ message: "All fields are required" });
    }

    let month, year;
    if (date) {
      const txDate = new Date(date);
      month = txDate.getUTCMonth() + 1;
      year = txDate.getUTCFullYear();
    } else {
      const now = new Date();
      month = now.getMonth() + 1;
      year = now.getFullYear();
    }

    let user = await User.findOne({ month, year });
    if (!user) {
      user = await User.create({ month, year, openingBalance: 0 });
    }

    // Resolve account — use provided or default
    let resolvedAccountId = null;
    if (accountId) {
      resolvedAccountId = accountId;
    } else {
      const defaultAccount = await Account.findOne({
        user: user._id,
        isDefault: true,
      });
      if (defaultAccount) resolvedAccountId = defaultAccount._id;
    }

    const transaction = await Transaction.create({
      user: user._id,
      type,
      amount: Number(amount),
      description: description.trim(),
      category,
      date: date ? new Date(date + "T12:00:00.000Z") : new Date(),
      notes: notes?.trim() || "",
      account: resolvedAccountId,
    });

    res.status(201).json(transaction);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateTransaction = async (req, res) => {
  try {
    const {
      type,
      amount,
      description,
      category,
      date,
      notes,
      account: accountId,
    } = req.body;

    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    if (type) transaction.type = type;
    if (amount) transaction.amount = Number(amount);
    if (description) transaction.description = description.trim();
    if (category) transaction.category = category;
    if (notes !== undefined) transaction.notes = notes?.trim() || "";
    if (accountId !== undefined) transaction.account = accountId || null;
    if (date) {
      transaction.date = new Date(date + "T12:00:00.000Z");

      // Check if date moved to a different month — update user ref
      const txDate = new Date(date);
      const newMonth = txDate.getUTCMonth() + 1;
      const newYear = txDate.getUTCFullYear();

      let user = await User.findOne({ month: newMonth, year: newYear });
      if (!user) {
        user = await User.create({
          month: newMonth,
          year: newYear,
          openingBalance: 0,
        });
      }
      transaction.user = user._id;
    }

    await transaction.save();
    res.json(transaction);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findByIdAndDelete(req.params.id);
    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }
    res.json({ message: "Transaction deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const exportTransactions = async (req, res) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month) || now.getMonth() + 1;
    const year = parseInt(req.query.year) || now.getFullYear();

    const user = await User.findOne({ month, year });
    if (!user) {
      return res.status(404).json({ message: "No data for this month" });
    }

    const transactions = await Transaction.find({ user: user._id })
      .populate("account", "name")
      .sort({
        date: -1,
        createdAt: -1,
      });

    // Build CSV
    const headers = "Date,Type,Category,Description,Amount,Account,Notes";
    const rows = transactions.map((t) => {
      const date = new Date(t.date).toISOString().split("T")[0];
      const desc = `"${t.description.replace(/"/g, '""')}"`;
      const notes = `"${(t.notes || "").replace(/"/g, '""')}"`;
      const account = t.account?.name || "Unassigned";
      return `${date},${t.type},${t.category},${desc},${t.amount},${account},${notes}`;
    });

    const csv = [headers, ...rows].join("\n");

    res.setHeader("Content-Type", "text/csv");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=transactions_${year}_${String(month).padStart(2, "0")}.csv`,
    );
    res.send(csv);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
