import { Document, Types } from "mongoose";
import { IMovie } from "../movie/movie.interface";
import { IThreater } from "../theater/theater.interface";

export interface ISeat {
  number: number;
  status: "AVAILABLE" | "BOOKED" | "LOCKED";
}

export interface ISeatRow {
  row: string;
  type: "PREMIUM" | "EXECUTIVE" | "NORMAL";
  price: number;
  seats: ISeat[];
}

export interface IShow extends Document {
  _id: string;
  movie: IMovie & { _id: Types.ObjectId };
  theater: IThreater & { _id: Types.ObjectId };
  location: string;
  format: string;
  audioType: string;
  startTime: string;
  date: string;
  priceMap: Map<string, number>;
  seatLayout: ISeatRow[];
}
