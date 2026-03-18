import express from "express";
import {
  getBudgets,
  upsertBudget,
  deleteBudget,
  getBudgetSummary,
} from "../controllers/budgetController.js";

const router = express.Router();

router.get("/", getBudgets);
router.get("/summary", getBudgetSummary);
router.post("/", upsertBudget);
router.delete("/:id", deleteBudget);

export default router;
