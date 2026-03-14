import dotenv from "dotenv";
dotenv.config();

export const config = {
  port: process.env.PORT || 9000,
  databaseUrl: process.env.MONGO_CONNECTION_STRING || "mongodb://localhost:27017/bookmyscreen",
  accessTokenSecret: process.env.ACCESS_TOKEN_SECRET || "access_secret",
  refreshTokenSecret: process.env.REFRESH_TOKEN_SECRET || "refresh_secret",
  nodemailerEmail: process.env.NODEMAILER_EMAIL || "",
  nodemailerPassword: process.env.NODEMAILER_PASSWORD || "",
  hashSecret: process.env.HASH_SECRET || "hash_secret",
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:5173",
  razorpayKeyId: process.env.RAZORPAY_KEY_ID || "",
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || "",
};
