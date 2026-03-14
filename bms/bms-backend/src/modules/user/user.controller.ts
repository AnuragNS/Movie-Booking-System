import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { UserModel } from "./user.model";
import { config } from "../../config/config";
import { AuthRequest } from "../../middlewares/auth.middleware";
import { Types } from "mongoose";

const generateTokens = (userId: string, role: string) => {
  const accessToken = jwt.sign({ _id: userId, role }, config.accessTokenSecret as string, { expiresIn: "15m" });
  const refreshToken = jwt.sign({ _id: userId }, config.refreshTokenSecret as string, { expiresIn: "7d" });
  return { accessToken, refreshToken };
};

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) { res.status(400).json({ message: "All fields required" }); return; }

    const existing = await UserModel.findOne({ email });
    if (existing) { res.status(409).json({ message: "Email already registered" }); return; }

    const hashed = await bcrypt.hash(password, 10);
    const user = await UserModel.create({ name, email, password: hashed, phone, isVerified: true });

    const id = (user._id as Types.ObjectId).toString();
    const { accessToken, refreshToken } = generateTokens(id, user.role);
    await UserModel.findByIdAndUpdate(user._id, { refreshToken });

    res.cookie("accessToken", accessToken, { httpOnly: true, maxAge: 15 * 60 * 1000 });
    res.cookie("refreshToken", refreshToken, { httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000 });
    res.status(201).json({ message: "Registered successfully", user: { _id: id, name: user.name, email: user.email, role: user.role }, accessToken });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;
    const user = await UserModel.findOne({ email });
    if (!user) { res.status(404).json({ message: "User not found" }); return; }

    const match = await bcrypt.compare(password, user.password);
    if (!match) { res.status(401).json({ message: "Invalid credentials" }); return; }

    const id = (user._id as Types.ObjectId).toString();
    const { accessToken, refreshToken } = generateTokens(id, user.role);
    await UserModel.findByIdAndUpdate(user._id, { refreshToken });

    res.cookie("accessToken", accessToken, { httpOnly: true, maxAge: 15 * 60 * 1000 });
    res.cookie("refreshToken", refreshToken, { httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000 });
    res.json({ message: "Login successful", user: { _id: id, name: user.name, email: user.email, role: user.role }, accessToken });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};

export const logout = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await UserModel.findByIdAndUpdate(req.user?._id, { refreshToken: "" });
    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");
    res.json({ message: "Logged out" });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};

export const getProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await UserModel.findById(req.user?._id).select("-password -refreshToken -otp");
    res.json({ user });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};

export const updateProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, phone } = req.body;
    const user = await UserModel.findByIdAndUpdate(req.user?._id, { name, phone }, { new: true }).select("-password -refreshToken");
    res.json({ message: "Profile updated", user });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};

export const refreshToken = async (req: Request, res: Response): Promise<void> => {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) { res.status(401).json({ message: "No refresh token" }); return; }

    const decoded = jwt.verify(token, config.refreshTokenSecret as string) as { _id: string };
    const user = await UserModel.findById(decoded._id);
    if (!user || user.refreshToken !== token) { res.status(401).json({ message: "Invalid refresh token" }); return; }

    const id = (user._id as Types.ObjectId).toString();
    const { accessToken, refreshToken: newRefresh } = generateTokens(id, user.role);
    await UserModel.findByIdAndUpdate(user._id, { refreshToken: newRefresh });

    res.cookie("accessToken", accessToken, { httpOnly: true, maxAge: 15 * 60 * 1000 });
    res.cookie("refreshToken", newRefresh, { httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000 });
    res.json({ accessToken });
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
};
