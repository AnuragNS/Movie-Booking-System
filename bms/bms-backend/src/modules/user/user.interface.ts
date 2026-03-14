import { Document } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role: "user" | "admin";
  isVerified: boolean;
  otp?: string;
  otpExpiry?: Date;
  refreshToken?: string;
}
