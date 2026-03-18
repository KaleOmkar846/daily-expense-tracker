import RecurringTransaction from "../models/RecurringTransaction.js";
import Transaction from "../models/Transaction.js";
import User from "../models/User.js";

// Get all recurring transactions
export const getRecurring = async (_req, res) => {
  try {
    const recurring = await RecurringTransaction.find().sort({ createdAt: -1 });
    res.json(recurring);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create a recurring transaction
export const createRecurring = async (req, res) => {
  try {
    const {
      type,
      amount,
      description,
      category,
      frequency,
      dayOfMonth,
      dayOfWeek,
      notes,
    } = req.body;

    if (!type || !amount || !description || !category || !frequency) {
      return res
        .status(400)
        .json({ message: "All required fields must be provided" });
    }

    // Calculate next due date
    const now = new Date();
    let nextDue = new Date();

    switch (frequency) {
      case "daily":
        nextDue.setDate(now.getDate() + 1);
        break;
      case "weekly":
        if (dayOfWeek !== undefined) {
          nextDue.setDate(
            now.getDate() + ((dayOfWeek - now.getDay() + 7) % 7 || 7),
          );
        } else {
          nextDue.setDate(now.getDate() + 7);
        }
        break;
      case "monthly":
        if (dayOfMonth) {
          nextDue = new Date(now.getFullYear(), now.getMonth() + 1, dayOfMonth);
        } else {
          nextDue.setMonth(now.getMonth() + 1);
        }
        break;
      case "yearly":
        nextDue.setFullYear(now.getFullYear() + 1);
        break;
    }

    const recurring = await RecurringTransaction.create({
      type,
      amount: Number(amount),
      description: description.trim(),
      category,
      frequency,
      dayOfMonth: dayOfMonth || undefined,
      dayOfWeek: dayOfWeek !== undefined ? dayOfWeek : undefined,
      nextDue,
      notes: notes?.trim() || "",
    });

    res.status(201).json(recurring);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update a recurring transaction
export const updateRecurring = async (req, res) => {
  try {
    const {
      type,
      amount,
      description,
      category,
      frequency,
      dayOfMonth,
      dayOfWeek,
      isActive,
      notes,
    } = req.body;

    const recurring = await RecurringTransaction.findById(req.params.id);
    if (!recurring) {
      return res
        .status(404)
        .json({ message: "Recurring transaction not found" });
    }

    if (type) recurring.type = type;
    if (amount) recurring.amount = Number(amount);
    if (description) recurring.description = description.trim();
    if (category) recurring.category = category;
    if (frequency) recurring.frequency = frequency;
    if (dayOfMonth !== undefined) recurring.dayOfMonth = dayOfMonth;
    if (dayOfWeek !== undefined) recurring.dayOfWeek = dayOfWeek;
    if (isActive !== undefined) recurring.isActive = isActive;
    if (notes !== undefined) recurring.notes = notes?.trim() || "";

    await recurring.save();
    res.json(recurring);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete a recurring transaction
export const deleteRecurring = async (req, res) => {
  try {
    const recurring = await RecurringTransaction.findByIdAndDelete(
      req.params.id,
    );
    if (!recurring) {
      return res
        .status(404)
        .json({ message: "Recurring transaction not found" });
    }
    res.json({ message: "Recurring transaction deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Process due recurring transactions (called on app load or via cron)
export const processDueRecurring = async (_req, res) => {
  try {
    const now = new Date();
    const dueItems = await RecurringTransaction.find({
      isActive: true,
      nextDue: { $lte: now },
    });

    const results = [];

    for (const item of dueItems) {
      // Get or create user for the transaction's month
      const txMonth = item.nextDue.getMonth() + 1;
      const txYear = item.nextDue.getFullYear();

      let user = await User.findOne({ month: txMonth, year: txYear });
      if (!user) {
        user = await User.create({
          month: txMonth,
          year: txYear,
          openingBalance: 0,
        });
      }

      // Create the transaction
      const transaction = await Transaction.create({
        user: user._id,
        type: item.type,
        amount: item.amount,
        description: `${item.description} (Recurring)`,
        category: item.category,
        date: item.nextDue,
        notes: item.notes || "",
      });

      results.push(transaction);

      // Update next due date
      const nextDue = new Date(item.nextDue);
      switch (item.frequency) {
        case "daily":
          nextDue.setDate(nextDue.getDate() + 1);
          break;
        case "weekly":
          nextDue.setDate(nextDue.getDate() + 7);
          break;
        case "monthly":
          nextDue.setMonth(nextDue.getMonth() + 1);
          break;
        case "yearly":
          nextDue.setFullYear(nextDue.getFullYear() + 1);
          break;
      }

      item.lastProcessed = item.nextDue;
      item.nextDue = nextDue;
      await item.save();
    }

    res.json({ processed: results.length, transactions: results });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
