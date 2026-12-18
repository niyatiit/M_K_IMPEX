import express from "express";
import { searchBuyers } from "../controllers/buyerController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();
router.get("/search", protect, searchBuyers);

export default router;