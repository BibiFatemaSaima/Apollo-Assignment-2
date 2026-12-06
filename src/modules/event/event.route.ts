// Event routes: create and manage events

import { Router } from "express";
import {
  createEventController,
  getAllEventsController,
  getEventByIdController,
  updateEventController,
  deleteEventController,
} from "./event.controller.js";
import { authenticate, authorize } from "../../middleware/auth.middleware.js";

const router = Router();

router.get("/", getAllEventsController);
router.get("/:id", getEventByIdController);

router.post("/", authenticate, authorize("organizer"), createEventController);

router.patch(
  "/:id",
  authenticate,
  authorize("organizer"),
  updateEventController,
);

export default router;
router.delete(
  "/:id",
  authenticate,
  authorize("organizer"),
  deleteEventController,
);
