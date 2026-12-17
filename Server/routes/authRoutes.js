import express from "express";
import {
  login,
  requestStatus,
  approvalPage,
  decide,
  me,
} from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.post("/login", login);
router.get("/request-status/:id", requestStatus);
router.get("/approval/:id", approvalPage);
router.post("/approval/:id/:decision", decide);
router.get("/me", protect, me);

export default router;