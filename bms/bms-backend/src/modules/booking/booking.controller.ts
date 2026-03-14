import { Request, Response } from "express";
import crypto from "crypto";
import { BookingModel } from "./booking.model";
import { ShowModel } from "../show/show.model";
import { AuthRequest } from "../../middlewares/auth.middleware";
import { config } from "../../config/config";

let Razorpay: any;
try { Razorpay = require("razorpay"); } catch { Razorpay = null; }

const getRazorpay = () => {
  if (!Razorpay || !config.razorpayKeyId) return null;
  return new Razorpay({ key_id: config.razorpayKeyId, key_secret: config.razorpayKeySecret });
};

export const createOrder = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { showId, seats, totalAmount } = req.body;
    const razorpay = getRazorpay();

    if (!razorpay) {
      const booking = await BookingModel.create({
        user: req.user?._id, show: showId, seats, totalAmount,
        orderId: `mock_${Date.now()}`, paymentStatus: "PENDING", bookingStatus: "PENDING",
      });
      res.json({ orderId: booking.orderId, bookingId: booking._id, mock: true });
      return;
    }

    const order = await razorpay.orders.create({ amount: Math.round(totalAmount * 100), currency: "INR", receipt: `receipt_${Date.now()}` });
    const booking = await BookingModel.create({
      user: req.user?._id, show: showId, seats, totalAmount,
      orderId: order.id, paymentStatus: "PENDING", bookingStatus: "PENDING",
    });
    res.json({ orderId: order.id, bookingId: booking._id, amount: order.amount, currency: order.currency });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};

export const verifyPayment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingId } = req.body;
    const booking = await BookingModel.findById(bookingId);
    if (!booking) { res.status(404).json({ message: "Booking not found" }); return; }

    if (booking.orderId?.startsWith("mock_")) {
      booking.paymentStatus = "SUCCESS";
      booking.bookingStatus = "CONFIRMED";
      await booking.save();
      await confirmSeats(booking.show.toString(), booking.seats);
      res.json({ message: "Payment confirmed", booking });
      return;
    }

    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto.createHmac("sha256", config.razorpayKeySecret as string).update(body).digest("hex");

    if (expectedSignature !== razorpay_signature) {
      booking.paymentStatus = "FAILED";
      await booking.save();
      res.status(400).json({ message: "Payment verification failed" });
      return;
    }

    booking.paymentId = razorpay_payment_id;
    booking.paymentStatus = "SUCCESS";
    booking.bookingStatus = "CONFIRMED";
    await booking.save();
    await confirmSeats(booking.show.toString(), booking.seats);
    res.json({ message: "Payment verified", booking });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};

const confirmSeats = async (showId: string, seats: string[]) => {
  const show = await ShowModel.findById(showId);
  if (!show) return;
  for (const seatId of seats) {
    const row = seatId.charAt(0);
    const num = parseInt(seatId.slice(1));
    const rowData = show.seatLayout.find((r) => r.row === row);
    if (!rowData) continue;
    const seat = rowData.seats.find((s) => s.number === num);
    if (seat) seat.status = "BOOKED";
  }
  await show.save();
};

export const getUserBookings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const bookings = await BookingModel.find({ user: req.user?._id })
      .populate({ path: "show", populate: [{ path: "movie" }, { path: "theater" }] })
      .sort({ createdAt: -1 });
    res.json({ bookings });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};

export const getBookingById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const booking = await BookingModel.findById(req.params.id)
      .populate({ path: "show", populate: [{ path: "movie" }, { path: "theater" }] });
    if (!booking) { res.status(404).json({ message: "Booking not found" }); return; }
    res.json({ booking });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};

export const getAllBookings = async (_req: Request, res: Response): Promise<void> => {
  try {
    const bookings = await BookingModel.find()
      .populate("user", "name email")
      .populate({ path: "show", populate: [{ path: "movie" }, { path: "theater" }] })
      .sort({ createdAt: -1 });
    res.json({ bookings });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};
