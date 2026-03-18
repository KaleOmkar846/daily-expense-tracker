import express from "express";
import {
  getUser,
  setOpeningBalance,
  getAvailableMonths,
} from "../controllers/userController.js";

const router = express.Router();

router.get("/", getUser);
router.get("/months", getAvailableMonths);
router.put("/balance", setOpeningBalance);

export default router;
