import mongoose, { Schema } from "mongoose";
import { IMovie } from "./movie.interface";

const movieSchema = new Schema<IMovie>(
  {
    title: { type: String, required: true },
    genre: [{ type: String }],
    rating: { type: Number, default: 0 },
    votes: { type: Number, default: 0 },
    languages: [{ type: String }],
    certification: { type: String },
    duration: { type: String },
    posterUrl: { type: String },
    releaseDate: { type: Date },
    description: { type: String },
    format: [{ type: String }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const MovieModel = mongoose.model<IMovie>("Movie", movieSchema);
