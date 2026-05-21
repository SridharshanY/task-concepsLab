import express from "express";
import { auth } from "../middleware/auth.js";

const router = express.Router();

router.post("/verify", auth, async (req, res) => {
  const { aadhaarNumber, fullName } = req.body;
  const digits = String(aadhaarNumber || "").replace(/\D/g, "");

  if (!fullName || digits.length !== 12) {
    return res.status(400).json({ message: "Valid name and 12 digit Aadhaar number are required" });
  }

  req.user.kycStatus = "verified";
  req.user.aadhaarLast4 = digits.slice(-4);
  await req.user.save();

  res.json({
    message: "KYC verified using mock service",
    kycStatus: req.user.kycStatus,
    aadhaarLast4: req.user.aadhaarLast4
  });
});

export default router;
