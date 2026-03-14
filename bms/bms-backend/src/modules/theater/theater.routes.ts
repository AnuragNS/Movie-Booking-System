import { Router, RequestHandler } from "express";
import { getAllTheaters, getTheaterById, createTheater, updateTheater, deleteTheater, getCities } from "./theater.controller";
import { authenticate, authorizeAdmin } from "../../middlewares/auth.middleware";

const router = Router();

router.get("/cities", getCities as RequestHandler);
router.get("/", getAllTheaters as RequestHandler);
router.get("/:id", getTheaterById as RequestHandler);
router.post("/", authenticate as RequestHandler, authorizeAdmin as RequestHandler, createTheater as RequestHandler);
router.put("/:id", authenticate as RequestHandler, authorizeAdmin as RequestHandler, updateTheater as RequestHandler);
router.delete("/:id", authenticate as RequestHandler, authorizeAdmin as RequestHandler, deleteTheater as RequestHandler);

export default router;
