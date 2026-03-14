import mongoose, { Schema } from "mongoose";
import { IShow } from "./show.interface";

const seatSchema = new Schema(
  { number: Number, status: { type: String, default: "AVAILABLE" } },
  { _id: false }
);

const seatRowSchema = new Schema(
  {
    row: String,
    type: { type: String, enum: ["PREMIUM", "EXECUTIVE", "NORMAL"] },
    price: Number,
    seats: [seatSchema],
  },
  { _id: false }
);

const showSchema = new Schema<IShow>(
  {
    movie: { type: Schema.Types.ObjectId, ref: "Movie", required: true },
    theater: { type: Schema.Types.ObjectId, ref: "Theater", required: true },
    location: { type: String },
    format: { type: String },
    audioType: { type: String },
    startTime: { type: String },
    date: { type: String },
    priceMap: { type: Map, of: Number },
    seatLayout: [seatRowSchema],
  },
  { timestamps: true }
);

export const ShowModel = mongoose.model<IShow>("Show", showSchema);
