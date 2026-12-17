// Booking routes: create and manage bookings

import { Router } from "express";
import {
  cancelBookingController,
  createBookingController,
  getMyBookingsController,
} from "./booking.controller.js";
import { authenticate } from "../../middleware/auth.middleware.js";

const router = Router();

router.post("/", authenticate, createBookingController);

router.get("/", authenticate, getMyBookingsController);

export default router;
router.patch("/:id/cancel", authenticate, cancelBookingController);
