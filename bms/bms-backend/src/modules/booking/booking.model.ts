import mongoose, { Schema } from "mongoose";
import { IBooking } from "./booking.interface";

const bookingSchema = new Schema<IBooking>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    show: { type: Schema.Types.ObjectId, ref: "Show", required: true },
    seats: [{ type: String }],
    totalAmount: { type: Number, required: true },
    paymentId: { type: String },
    orderId: { type: String },
    paymentStatus: { type: String, enum: ["PENDING", "SUCCESS", "FAILED"], default: "PENDING" },
    bookingStatus: { type: String, enum: ["CONFIRMED", "CANCELLED", "PENDING"], default: "PENDING" },
  },
  { timestamps: true }
);

export const BookingModel = mongoose.model<IBooking>("Booking", bookingSchema);
