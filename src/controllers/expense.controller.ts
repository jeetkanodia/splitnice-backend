import { Request, Response } from "express";
import { addExpenseService, getGroupBalancesService, getGroupExpensesService, settleBalancesService } from "../services/expense.service";

interface AuthRequest extends Request {
  user?: any;
}

export const addExpense = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const { groupId } = req.params as { groupId: string };
    const { amount, description } = req.body;

    const expense = await addExpenseService(
      groupId,
      req.user.userId,
      amount,
      description
    );

    res.status(201).json(expense);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const getGroupExpenses = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const { groupId } = req.params as { groupId: string };

    const expenses = await getGroupExpensesService(
      groupId,
      req.user.userId
    );

    res.status(200).json(expenses);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};


export const getBalances = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const { groupId } = req.params as { groupId: string };

    const balances = await getGroupBalancesService(groupId);

    res.status(200).json(balances);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};


export const getSettlementSuggestions = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const { groupId } = req.params as { groupId: string };

    const settlements = await settleBalancesService(groupId);

    res.status(200).json(settlements);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};