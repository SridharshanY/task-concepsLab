import express from "express";
import User from "../models/User.js";
import Transaction from "../models/Transaction.js";
import { auth } from "../middleware/auth.js";

const router = express.Router();

router.get("/", auth, async (req, res) => {
  const transactions = await Transaction.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(20);
  res.json({ balance: req.user.walletBalance, transactions });
});

router.post("/add", auth, async (req, res) => {
  const amount = Number(req.body.amount);

  if (!amount || amount <= 0) {
    return res.status(400).json({ message: "Amount must be greater than zero" });
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $inc: { walletBalance: amount } },
    { new: true }
  );

  const transaction = await Transaction.create({
    user: user._id,
    type: "credit",
    amount,
    description: "Demo wallet top up",
    balanceAfter: user.walletBalance
  });

  res.status(201).json({ balance: user.walletBalance, transaction });
});

router.post("/withdraw", auth, async (req, res) => {
  const amount = Number(req.body.amount);

  if (!amount || amount <= 0) {
    return res.status(400).json({ message: "Amount must be greater than zero" });
  }

  const user = await User.findById(req.user._id);

  if (user.walletBalance < amount) {
    return res.status(400).json({ message: "Insufficient balance" });
  }

  user.walletBalance -= amount;
  await user.save();

  const transaction = await Transaction.create({
    user: user._id,
    type: "debit",
    amount,
    description: "Demo wallet withdrawal",
    balanceAfter: user.walletBalance
  });

  res.status(201).json({ balance: user.walletBalance, transaction });
});

export default router;
