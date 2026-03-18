import express from "express";
import {
  getAccounts,
  createAccount,
  updateAccount,
  setDefaultAccount,
  deleteAccount,
  transferBetweenAccounts,
} from "../controllers/accountController.js";

const router = express.Router();

router.get("/", getAccounts);
router.post("/", createAccount);
router.post("/transfer", transferBetweenAccounts);
router.put("/:id", updateAccount);
router.put("/:id/default", setDefaultAccount);
router.delete("/:id", deleteAccount);

export default router;
