import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import { config } from "./config/config";

import userRoutes from "./modules/user/user.routes";
import movieRoutes from "./modules/movie/movie.routes";
import theaterRoutes from "./modules/theater/theater.routes";
import showRoutes from "./modules/show/show.routes";
import bookingRoutes from "./modules/booking/booking.routes";

dotenv.config();

const app = express();

app.use(cors({ credentials: true, origin: [config.frontendUrl, "http://localhost:5173"] }));
app.use(cookieParser());
app.use(express.json());

// Routes
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/movies", movieRoutes);
app.use("/api/v1/theaters", theaterRoutes);
app.use("/api/v1/shows", showRoutes);
app.use("/api/v1/bookings", bookingRoutes);

app.get("/", (_, res) => { res.json({ message: "Welcome to BookMyScreen API" }); });

// Connect DB
mongoose
  .connect(config.databaseUrl as string)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("DB connection error:", err));

export default app;
