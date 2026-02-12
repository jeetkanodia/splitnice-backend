import mongoose, { Document, Types } from "mongoose";

export interface ISplit {
  userId: Types.ObjectId;
  amount: number; // stored in paise
}

export interface IExpense extends Document {
  groupId: Types.ObjectId;
  paidBy: Types.ObjectId;
  amount: number; // total amount in paise
  description: string;
  splits: ISplit[];
}

const expenseSchema = new mongoose.Schema<IExpense>(
  {
    groupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Group",
      required: true
    },
    paidBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    amount: {
      type: Number,
      required: true
    },
    description: {
      type: String
    },
    splits: [
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User"
        },
        amount: Number
      }
    ]
  },
  { timestamps: true }
);

export default mongoose.model<IExpense>("Expense", expenseSchema);
