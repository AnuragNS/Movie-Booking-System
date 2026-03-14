import { Document } from "mongoose";

export interface IMovie extends Document {
  title: string;
  genre: string[];
  rating: number;
  votes: number;
  languages: string[];
  certification: string;
  duration: string;
  posterUrl: string;
  releaseDate: Date;
  description: string;
  format?: string[];
  isActive: boolean;
}
