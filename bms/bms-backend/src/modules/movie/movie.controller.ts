import { Request, Response } from "express";
import { MovieModel } from "./movie.model";

export const getAllMovies = async (_req: Request, res: Response): Promise<void> => {
  try {
    const movies = await MovieModel.find({ isActive: true }).sort({ createdAt: -1 });
    res.json({ movies });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};

export const getMovieById = async (req: Request, res: Response): Promise<void> => {
  try {
    const movie = await MovieModel.findById(req.params.id);
    if (!movie) { res.status(404).json({ message: "Movie not found" }); return; }
    res.json({ movie });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};

export const createMovie = async (req: Request, res: Response): Promise<void> => {
  try {
    const movie = await MovieModel.create(req.body);
    res.status(201).json({ message: "Movie created", movie });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};

export const updateMovie = async (req: Request, res: Response): Promise<void> => {
  try {
    const movie = await MovieModel.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ message: "Movie updated", movie });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteMovie = async (req: Request, res: Response): Promise<void> => {
  try {
    await MovieModel.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ message: "Movie deleted" });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};
