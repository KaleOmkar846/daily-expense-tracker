import User from "../models/User.js";
import Transaction from "../models/Transaction.js";

const calculateBalance = async (user) => {
  const result = await Transaction.aggregate([
    { $match: { user: user._id } },
    {
      $group: {
        _id: "$type",
        total: { $sum: "$amount" },
      },
    },
  ]);

  const totals = { credit: 0, debit: 0 };
  result.forEach((r) => {
    totals[r._id] = r.total;
  });

  return {
    totalCredits: totals.credit,
    totalDebits: totals.debit,
    currentBalance: user.openingBalance + totals.credit - totals.debit,
  };
};

export const getUser = async (req, res) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month) || now.getMonth() + 1;
    const year = parseInt(req.query.year) || now.getFullYear();

    let user = await User.findOne({ month, year });

    if (!user) {
      user = await User.create({ month, year, openingBalance: 0 });
    }

    const balanceData = await calculateBalance(user);

    res.json({ ...user.toObject(), ...balanceData });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAvailableMonths = async (_req, res) => {
  try {
    const months = await User.find({}, { month: 1, year: 1, _id: 0 }).sort({
      year: -1,
      month: -1,
    });
    res.json(months);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const setOpeningBalance = async (req, res) => {
  try {
    const { openingBalance, month: reqMonth, year: reqYear } = req.body;

    if (openingBalance == null || openingBalance < 0) {
      return res
        .status(400)
        .json({ message: "Valid opening balance is required" });
    }

    const now = new Date();
    const month = reqMonth || now.getMonth() + 1;
    const year = reqYear || now.getFullYear();

    let user = await User.findOne({ month, year });

    if (!user) {
      user = await User.create({ month, year, openingBalance });
    } else {
      user.openingBalance = openingBalance;
      await user.save();
    }

    const balanceData = await calculateBalance(user);

    res.json({ ...user.toObject(), ...balanceData });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
