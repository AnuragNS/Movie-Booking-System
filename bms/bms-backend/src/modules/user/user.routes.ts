import { Router, RequestHandler } from "express";
import { register, login, logout, getProfile, updateProfile, refreshToken } from "./user.controller";
import { authenticate } from "../../middlewares/auth.middleware";

const router = Router();

router.post("/register", register as RequestHandler);
router.post("/login", login as RequestHandler);
router.post("/logout", authenticate as RequestHandler, logout as RequestHandler);
router.get("/profile", authenticate as RequestHandler, getProfile as RequestHandler);
router.put("/profile", authenticate as RequestHandler, updateProfile as RequestHandler);
router.post("/refresh-token", refreshToken as RequestHandler);

export default router;
