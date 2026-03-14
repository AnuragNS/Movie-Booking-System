import { Request, Response } from "express";
import { TheaterModel } from "./theater.model";

export const getAllTheaters = async (req: Request, res: Response): Promise<void> => {
  try {
    const { city } = req.query;
    const filter = city ? { city: { $regex: city as string, $options: "i" } } : {};
    const theaters = await TheaterModel.find(filter).sort({ name: 1 });
    res.json({ theaters });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};

export const getTheaterById = async (req: Request, res: Response): Promise<void> => {
  try {
    const theater = await TheaterModel.findById(req.params.id);
    if (!theater) { res.status(404).json({ message: "Theater not found" }); return; }
    res.json({ theater });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};

export const createTheater = async (req: Request, res: Response): Promise<void> => {
  try {
    const theater = await TheaterModel.create(req.body);
    res.status(201).json({ message: "Theater created", theater });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};

export const updateTheater = async (req: Request, res: Response): Promise<void> => {
  try {
    const theater = await TheaterModel.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ message: "Theater updated", theater });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteTheater = async (req: Request, res: Response): Promise<void> => {
  try {
    await TheaterModel.findByIdAndDelete(req.params.id);
    res.json({ message: "Theater deleted" });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};

export const getCities = async (_req: Request, res: Response): Promise<void> => {
  try {
    const cities = await TheaterModel.distinct("city");
    res.json({ cities });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};
