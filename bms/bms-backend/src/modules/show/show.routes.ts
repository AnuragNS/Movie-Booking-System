import { Router, RequestHandler } from "express";
import { getShowsByMovieAndCity, getShowById, createShow, updateShow, deleteShow, lockSeats } from "./show.controller";
import { authenticate, authorizeAdmin } from "../../middlewares/auth.middleware";

const router = Router();

router.get("/", getShowsByMovieAndCity as RequestHandler);
router.get("/:id", getShowById as RequestHandler);
router.post("/lock-seats", authenticate as RequestHandler, lockSeats as RequestHandler);
router.post("/", authenticate as RequestHandler, authorizeAdmin as RequestHandler, createShow as RequestHandler);
router.put("/:id", authenticate as RequestHandler, authorizeAdmin as RequestHandler, updateShow as RequestHandler);
router.delete("/:id", authenticate as RequestHandler, authorizeAdmin as RequestHandler, deleteShow as RequestHandler);

export default router;
