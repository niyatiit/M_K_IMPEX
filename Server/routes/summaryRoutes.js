import express from "express";
import { getSummary } from "../controllers/summaryController.js";
import { protect, mainOnly } from "../middleware/auth.js";

const router = express.Router();
router.get("/", protect, mainOnly, getSummary);

export default router;