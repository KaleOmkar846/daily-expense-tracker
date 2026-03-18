import Account from "../models/Account.js";
import Transaction from "../models/Transaction.js";
import User from "../models/User.js";

// Get all accounts for a month (with computed balances)
export const getAccounts = async (req, res) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month) || now.getMonth() + 1;
    const year = parseInt(req.query.year) || now.getFullYear();

    let user = await User.findOne({ month, year });
    if (!user) {
      return res.json([]);
    }

    const accounts = await Account.find({
      user: user._id,
      isActive: true,
    }).sort({
      isDefault: -1,
      name: 1,
    });

    // If no accounts exist, create a default "Cash" account
    if (accounts.length === 0) {
      const defaultAccount = await Account.create({
        user: user._id,
        name: "Cash",
        type: "cash",
        icon: "💵",
        color: "#00e5a0",
        openingBalance: user.openingBalance || 0,
        isDefault: true,
      });
      return res.json([
        {
          ...defaultAccount.toObject(),
          totalCredits: user.totalCredits || 0,
          totalDebits: user.totalDebits || 0,
          currentBalance:
            defaultAccount.openingBalance +
            (user.totalCredits || 0) -
            (user.totalDebits || 0),
        },
      ]);
    }

    // Compute balance per account from transactions (split by transfer vs real)
    const balances = await Transaction.aggregate([
      {
        $match: {
          user: user._id,
          account: { $in: accounts.map((a) => a._id) },
        },
      },
      {
        $group: {
          _id: {
            account: "$account",
            type: "$type",
            isTransfer: { $ifNull: ["$isTransfer", false] },
          },
          total: { $sum: "$amount" },
        },
      },
    ]);

    const balanceMap = {};
    balances.forEach((b) => {
      const accId = b._id.account.toString();
      if (!balanceMap[accId])
        balanceMap[accId] = {
          credit: 0,
          debit: 0,
          transferCredit: 0,
          transferDebit: 0,
        };
      if (b._id.isTransfer) {
        balanceMap[accId][
          `transfer${b._id.type === "credit" ? "Credit" : "Debit"}`
        ] = b.total;
      } else {
        balanceMap[accId][b._id.type] = b.total;
      }
    });

    // Also compute for transactions with no account (legacy)
    const unassigned = await Transaction.aggregate([
      {
        $match: {
          user: user._id,
          $or: [{ account: { $exists: false } }, { account: null }],
        },
      },
      {
        $group: {
          _id: "$type",
          total: { $sum: "$amount" },
        },
      },
    ]);

    // Add unassigned totals to default account
    const defaultAcc = accounts.find((a) => a.isDefault);
    if (defaultAcc && unassigned.length > 0) {
      const defId = defaultAcc._id.toString();
      if (!balanceMap[defId])
        balanceMap[defId] = {
          credit: 0,
          debit: 0,
          transferCredit: 0,
          transferDebit: 0,
        };
      unassigned.forEach((u) => {
        balanceMap[defId][u._id] += u.total;
      });
    }

    const result = accounts.map((acc) => {
      const accId = acc._id.toString();
      const credits = balanceMap[accId]?.credit || 0;
      const debits = balanceMap[accId]?.debit || 0;
      const transferCredits = balanceMap[accId]?.transferCredit || 0;
      const transferDebits = balanceMap[accId]?.transferDebit || 0;
      const allCredits = credits + transferCredits;
      const allDebits = debits + transferDebits;
      return {
        ...acc.toObject(),
        totalCredits: credits,
        totalDebits: debits,
        transferCredits,
        transferDebits,
        currentBalance: acc.openingBalance + allCredits - allDebits,
      };
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create a new account
export const createAccount = async (req, res) => {
  try {
    const {
      name,
      type,
      icon,
      color,
      openingBalance,
      month: reqMonth,
      year: reqYear,
    } = req.body;

    if (!name || !type) {
      return res.status(400).json({ message: "Name and type are required" });
    }

    const now = new Date();
    const month = reqMonth || now.getMonth() + 1;
    const year = reqYear || now.getFullYear();

    let user = await User.findOne({ month, year });
    if (!user) {
      user = await User.create({ month, year, openingBalance: 0 });
    }

    // Check if this is the first account — make it default
    const existingCount = await Account.countDocuments({ user: user._id });

    const account = await Account.create({
      user: user._id,
      name: name.trim(),
      type,
      icon: icon || "💵",
      color: color || "#d4a843",
      openingBalance: Number(openingBalance) || 0,
      isDefault: existingCount === 0,
    });

    res.status(201).json(account);
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(400)
        .json({ message: "An account with this name already exists" });
    }
    res.status(400).json({ message: error.message });
  }
};

// Update an account
export const updateAccount = async (req, res) => {
  try {
    const { name, type, icon, color, openingBalance, isActive } = req.body;

    const account = await Account.findById(req.params.id);
    if (!account) {
      return res.status(404).json({ message: "Account not found" });
    }

    if (name !== undefined) account.name = name.trim();
    if (type !== undefined) account.type = type;
    if (icon !== undefined) account.icon = icon;
    if (color !== undefined) account.color = color;
    if (openingBalance !== undefined)
      account.openingBalance = Number(openingBalance);
    if (isActive !== undefined) account.isActive = isActive;

    await account.save();
    res.json(account);
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(400)
        .json({ message: "An account with this name already exists" });
    }
    res.status(400).json({ message: error.message });
  }
};

// Set default account
export const setDefaultAccount = async (req, res) => {
  try {
    const account = await Account.findById(req.params.id);
    if (!account) {
      return res.status(404).json({ message: "Account not found" });
    }

    // Unset old default
    await Account.updateMany(
      { user: account.user, isDefault: true },
      { isDefault: false },
    );

    account.isDefault = true;
    await account.save();

    res.json(account);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete an account (soft-delete: set isActive = false)
export const deleteAccount = async (req, res) => {
  try {
    const account = await Account.findById(req.params.id);
    if (!account) {
      return res.status(404).json({ message: "Account not found" });
    }

    if (account.isDefault) {
      return res.status(400).json({
        message:
          "Cannot delete the default account. Set another account as default first.",
      });
    }

    // Move transactions from this account to the default account
    const defaultAccount = await Account.findOne({
      user: account.user,
      isDefault: true,
    });

    if (defaultAccount) {
      await Transaction.updateMany(
        { account: account._id },
        { account: defaultAccount._id },
      );
    }

    account.isActive = false;
    await account.save();

    res.json({
      message: "Account deactivated and transactions moved to default account",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Transfer between accounts
export const transferBetweenAccounts = async (req, res) => {
  try {
    const {
      fromAccountId,
      toAccountId,
      amount,
      description,
      date,
      month: reqMonth,
      year: reqYear,
    } = req.body;

    if (!fromAccountId || !toAccountId || !amount || amount <= 0) {
      return res.status(400).json({
        message: "From account, to account, and a positive amount are required",
      });
    }

    if (fromAccountId === toAccountId) {
      return res
        .status(400)
        .json({ message: "Cannot transfer to the same account" });
    }

    const fromAccount = await Account.findById(fromAccountId);
    const toAccount = await Account.findById(toAccountId);

    if (!fromAccount || !toAccount) {
      return res
        .status(404)
        .json({ message: "One or both accounts not found" });
    }

    const now = new Date();
    const month = reqMonth || now.getMonth() + 1;
    const year = reqYear || now.getFullYear();

    let user = await User.findOne({ month, year });
    if (!user) {
      user = await User.create({ month, year, openingBalance: 0 });
    }

    const txDate = date ? new Date(date + "T12:00:00.000Z") : new Date();
    const desc =
      description || `Transfer: ${fromAccount.name} → ${toAccount.name}`;

    // Create debit from source
    const debitTx = await Transaction.create({
      user: user._id,
      type: "debit",
      amount: Number(amount),
      description: desc,
      category: "Other",
      date: txDate,
      account: fromAccount._id,
      notes: `Transfer to ${toAccount.name}`,
      isTransfer: true,
    });

    // Create credit to destination
    const creditTx = await Transaction.create({
      user: user._id,
      type: "credit",
      amount: Number(amount),
      description: desc,
      category: "Other",
      date: txDate,
      account: toAccount._id,
      notes: `Transfer from ${fromAccount.name}`,
      isTransfer: true,
    });

    res.status(201).json({
      message: "Transfer completed",
      debit: debitTx,
      credit: creditTx,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
