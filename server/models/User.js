import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      default: "Default User",
    },
    openingBalance: {
      type: Number,
      default: 0,
    },
    month: {
      type: Number,
      required: true,
    },
    year: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true },
);

userSchema.index({ month: 1, year: 1 }, { unique: true });

export default mongoose.model("User", userSchema);
