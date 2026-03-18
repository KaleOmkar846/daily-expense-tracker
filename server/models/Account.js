import mongoose from "mongoose";

const accountSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
    },
    type: {
      type: String,
      enum: ["cash", "bank", "credit_card", "wallet", "savings", "investment"],
      required: true,
    },
    icon: {
      type: String,
      default: "💵",
    },
    color: {
      type: String,
      default: "#d4a843",
    },
    openingBalance: {
      type: Number,
      default: 0,
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

accountSchema.index({ user: 1, name: 1 }, { unique: true });

export default mongoose.model("Account", accountSchema);
