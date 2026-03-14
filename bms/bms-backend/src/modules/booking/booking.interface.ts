import { Document, Types } from "mongoose";

export interface IBooking extends Document {
  user: Types.ObjectId;
  show: Types.ObjectId;
  seats: string[];
  totalAmount: number;
  paymentId?: string;
  orderId?: string;
  paymentStatus: "PENDING" | "SUCCESS" | "FAILED";
  bookingStatus: "CONFIRMED" | "CANCELLED" | "PENDING";
}
