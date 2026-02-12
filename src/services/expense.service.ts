import Expense from "../models/Expense";
import Group from "../models/Group";
import { Types } from "mongoose";
import User from "../models/User";

export const addExpenseService = async (
    groupId: string,
    paidBy: string,
    amountInRupees: number,
    description: string
) => {
    const group = await Group.findById(groupId);

    if (!group) throw new Error("Group not found");

    // Ensure payer is in group
    if (!group.members.includes(new Types.ObjectId(paidBy))) {
        throw new Error("User not in group");
    }

    const amountInPaise = Math.round(amountInRupees * 100);

    const memberCount = group.members.length;
    const splitAmount = Math.floor(amountInPaise / memberCount);

    const splits = group.members.map((memberId) => ({
        userId: memberId,
        amount: splitAmount
    }));

    const expense = await Expense.create({
        groupId,
        paidBy,
        amount: amountInPaise,
        description,
        splits
    });

    return expense;
};

export const getGroupExpensesService = async (
    groupId: string,
    userId: string
) => {
    const group = await Group.findById(groupId);

    if (!group) throw new Error("Group not found");

    // Ensure user is part of group
    if (!group.members.includes(new Types.ObjectId(userId))) {
        throw new Error("User not part of the group");
    }

    const expenses = await Expense.find({ groupId })
        .populate("paidBy", "name")
        .sort({ createdAt: -1 });

    return expenses;
};


export const getGroupBalancesService = async (groupId: string) => {
    const expenses = await Expense.find({ groupId });

    const balanceMap: Record<string, number> = {};

    expenses.forEach((expense) => {
        const paidBy = expense.paidBy.toString();

        if (!balanceMap[paidBy]) balanceMap[paidBy] = 0;
        balanceMap[paidBy] += expense.amount;

        expense.splits.forEach((split) => {
            const userId = split.userId.toString();

            if (!balanceMap[userId]) balanceMap[userId] = 0;
            balanceMap[userId] -= split.amount;
        });
    });

    const users = await User.find({
        _id: { $in: Object.keys(balanceMap) }
    });

    return users.map((user) => ({
        _id: user._id,
        name: user.name,
        amount: balanceMap[user._id.toString()]
    }));
};

export const settleBalancesService = async (groupId: string) => {
    const userBalances = await getGroupBalancesService(groupId);

    const balanceMap: Record<string, number> = {};
    userBalances.forEach((ub) => {
        balanceMap[ub._id.toString()] = ub.amount;
    });

    const creditors: { userId: string; amount: number }[] = [];
    const debtors: { userId: string; amount: number }[] = [];

    // Separate creditors and debtors
    for (const userId in balanceMap) {
        const amount = balanceMap[userId];

        if (amount > 0) {
            creditors.push({ userId, amount });
        } else if (amount < 0) {
            debtors.push({ userId, amount: Math.abs(amount) });
        }
    }

    // Sort descending
    creditors.sort((a, b) => b.amount - a.amount);
    debtors.sort((a, b) => b.amount - a.amount);

    const settlements: {
        from: string;
        to: string;
        amount: number;
    }[] = [];

    let i = 0;
    let j = 0;

    while (i < debtors.length && j < creditors.length) {
        const debtor = debtors[i];
        const creditor = creditors[j];

        const settleAmount = Math.min(debtor.amount, creditor.amount);

        settlements.push({
            from: debtor.userId,
            to: creditor.userId,
            amount: settleAmount
        });

        debtor.amount -= settleAmount;
        creditor.amount -= settleAmount;

        if (debtor.amount === 0) i++;
        if (creditor.amount === 0) j++;
    }
    const enrichedSettlements = await Promise.all(
        settlements.map(async (s) => {
            const fromUser = await User.findById(s.from).select("name");
            const toUser = await User.findById(s.to).select("name");

            return {
                from: {
                    _id: s.from,
                    name: fromUser?.name
                },
                to: {
                    _id: s.to,
                    name: toUser?.name
                },
                amount: s.amount
            };
        })
    );

    return enrichedSettlements;
};

