import jwt from "jsonwebtoken";

export const createToken = (user) => {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET || "dev_secret", { expiresIn: "7d" });
};
