import { Request, Response } from "express";
import { ShowModel } from "./show.model";
import { generateSeatLayout, groupShowsByTheatreAndMovie } from "../../utils/index";
import { AuthRequest } from "../../middlewares/auth.middleware";

export const getShowsByMovieAndCity = async (req: Request, res: Response): Promise<void> => {
  try {
    const { movieId, city, date } = req.query;
    const filter: Record<string, unknown> = {};
    if (movieId) filter.movie = movieId;
    if (date) filter.date = date;

    const shows = await ShowModel.find(filter).populate("movie").populate("theater");

    const filtered = city
      ? shows.filter((s) => {
          const t = s.theater as unknown as { city?: string };
          return t?.city?.toLowerCase() === (city as string).toLowerCase();
        })
      : shows;

    const grouped = groupShowsByTheatreAndMovie(filtered as any);
    res.json({ shows: grouped });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};

export const getShowById = async (req: Request, res: Response): Promise<void> => {
  try {
    const show = await ShowModel.findById(req.params.id).populate("movie").populate("theater");
    if (!show) { res.status(404).json({ message: "Show not found" }); return; }
    res.json({ show });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};

export const createShow = async (req: Request, res: Response): Promise<void> => {
  try {
    const show = await ShowModel.create({ ...req.body, seatLayout: generateSeatLayout() });
    res.status(201).json({ message: "Show created", show });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};

export const updateShow = async (req: Request, res: Response): Promise<void> => {
  try {
    const show = await ShowModel.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ message: "Show updated", show });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteShow = async (req: Request, res: Response): Promise<void> => {
  try {
    await ShowModel.findByIdAndDelete(req.params.id);
    res.json({ message: "Show deleted" });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};

export const lockSeats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { showId, seats } = req.body;
    const show = await ShowModel.findById(showId);
    if (!show) { res.status(404).json({ message: "Show not found" }); return; }

    for (const seatId of seats as string[]) {
      const row = seatId.charAt(0);
      const num = parseInt(seatId.slice(1));
      const rowData = show.seatLayout.find((r) => r.row === row);
      if (!rowData) continue;
      const seat = rowData.seats.find((s) => s.number === num);
      if (seat && seat.status === "AVAILABLE") seat.status = "LOCKED";
      else { res.status(409).json({ message: `Seat ${seatId} is not available` }); return; }
    }

    await show.save();
    res.json({ message: "Seats locked" });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};
