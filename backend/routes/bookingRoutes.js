import { Router } from "express";
import {
  createBooking,
  deleteBooking,
  getBookingById,
  getBookings,
  getMyBookings,
} from "../controllers/bookingController.js";
import { requireAdmin, requireAuth } from "../middleware/auth.js";

const router = Router();

router.post("/", requireAuth, createBooking);
router.get("/mine", requireAuth, getMyBookings);
router.get("/", requireAuth, requireAdmin, getBookings);
router.get("/:id", requireAuth, getBookingById);
router.delete("/:id", requireAuth, deleteBooking);

export default router;
