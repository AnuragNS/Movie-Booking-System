import { Router, RequestHandler } from "express";
import { getAllMovies, getMovieById, createMovie, updateMovie, deleteMovie } from "./movie.controller";
import { authenticate, authorizeAdmin } from "../../middlewares/auth.middleware";

const router = Router();

router.get("/", getAllMovies as RequestHandler);
router.get("/:id", getMovieById as RequestHandler);
router.post("/", authenticate as RequestHandler, authorizeAdmin as RequestHandler, createMovie as RequestHandler);
router.put("/:id", authenticate as RequestHandler, authorizeAdmin as RequestHandler, updateMovie as RequestHandler);
router.delete("/:id", authenticate as RequestHandler, authorizeAdmin as RequestHandler, deleteMovie as RequestHandler);

export default router;
