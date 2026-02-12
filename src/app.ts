import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes";
import { protect } from "./middleware/auth.middleware";
import groupRoutes from "./routes/group.routes";
import expenseRoutes from "./routes/expense.routes";
const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({ message: "Splitnice API is running 🚀" });
});

app.use("/api/auth", authRoutes);

app.get("/api/protected", protect, (req, res) => {
  res.json({ message: "Protected route works" });
});

app.use("/api/groups", groupRoutes);
app.use("/api/expenses", expenseRoutes);

export default app;
