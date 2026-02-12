import express from "express";
import { addExpense, getBalances, getSettlementSuggestions } from "../controllers/expense.controller";
import { protect } from "../middleware/auth.middleware";

const router = express.Router();

router.post("/:groupId", protect, addExpense);
router.get("/:groupId/balances", protect, getBalances);
router.get("/:groupId/settlements", protect, getSettlementSuggestions);


export default router;
