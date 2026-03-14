import { Document } from "mongoose";

export interface IThreater extends Document {
  name: string;
  location: string;
  city: string;
  state: string;
  logo?: string;
}
