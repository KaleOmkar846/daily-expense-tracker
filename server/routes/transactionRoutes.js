import express from "express";
import {
  getTransactions,
  addTransaction,
  updateTransaction,
  deleteTransaction,
  exportTransactions,
} from "../controllers/transactionController.js";

const router = express.Router();

router.get("/", getTransactions);
router.get("/export", exportTransactions);
router.post("/", addTransaction);
router.put("/:id", updateTransaction);
router.delete("/:id", deleteTransaction);

export default router;
