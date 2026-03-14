import { Router, RequestHandler } from "express";
import { createOrder, verifyPayment, getUserBookings, getBookingById, getAllBookings } from "./booking.controller";
import { authenticate, authorizeAdmin } from "../../middlewares/auth.middleware";

const router = Router();

router.post("/create-order", authenticate as RequestHandler, createOrder as RequestHandler);
router.post("/verify-payment", authenticate as RequestHandler, verifyPayment as RequestHandler);
router.get("/my-bookings", authenticate as RequestHandler, getUserBookings as RequestHandler);
router.get("/all", authenticate as RequestHandler, authorizeAdmin as RequestHandler, getAllBookings as RequestHandler);
router.get("/:id", authenticate as RequestHandler, getBookingById as RequestHandler);

export default router;
