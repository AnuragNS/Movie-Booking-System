import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config/config";
import { UserModel } from "../modules/user/user.model";

export interface AuthRequest extends Request {
  user?: { _id: string; role: string; email: string };
}

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const token = req.cookies?.accessToken || req.headers.authorization?.split(" ")[1];
    if (!token) { res.status(401).json({ message: "Unauthorized" }); return; }

    const decoded = jwt.verify(token, config.accessTokenSecret as string) as { _id: string };
    const user = await UserModel.findById(decoded._id).select("-password");
    if (!user) { res.status(401).json({ message: "User not found" }); return; }

    req.user = { _id: (user._id as unknown as { toString(): string }).toString(), role: user.role, email: user.email };
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired token" });
  }
};

export const authorizeAdmin = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (req.user?.role !== "admin") { res.status(403).json({ message: "Admin access required" }); return; }
  next();
};
