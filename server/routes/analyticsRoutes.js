import express from "express";
import {
  getCategoryBreakdown,
  getDailyTrend,
  getMonthlyComparison,
  getSummaryStats,
} from "../controllers/analyticsController.js";

const router = express.Router();

router.get("/categories", getCategoryBreakdown);
router.get("/daily-trend", getDailyTrend);
router.get("/comparison", getMonthlyComparison);
router.get("/summary", getSummaryStats);

export default router;
