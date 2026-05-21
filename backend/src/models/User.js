import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, unique: true, trim: true },
    passwordHash: { type: String, required: true },
    otpCode: String,
    otpExpiresAt: Date,
    kycStatus: { type: String, enum: ["pending", "verified", "rejected"], default: "pending" },
    aadhaarLast4: String,
    walletBalance: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
