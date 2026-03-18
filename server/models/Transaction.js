import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: ["credit", "debit"],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: [0.01, "Amount must be greater than 0"],
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    category: {
      type: String,
      enum: [
        "Food",
        "Groceries",
        "Transport",
        "Bills",
        "Utilities",
        "Rent",
        "Shopping",
        "Entertainment",
        "Health",
        "Education",
        "Insurance",
        "Subscriptions",
        "Travel",
        "Gifts",
        "Personal Care",
        "Pets",
        "Salary",
        "Freelance",
        "Business",
        "Investment",
        "Dividends",
        "Rental Income",
        "Refund",
        "Bonus",
        "Parents",
        "Other",
      ],
      required: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
    account: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
      default: null,
    },
    date: {
      type: Date,
      default: Date.now,
    },
    isTransfer: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

transactionSchema.index({ user: 1, date: -1 });

export default mongoose.model("Transaction", transactionSchema);
