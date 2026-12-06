// Event controller: handle event requests

import { Response } from "express";
import { AuthRequest } from "../../middleware/auth.middleware.js";
import {
  createEventService,
  getAllEventsService,
  getEventByIdService,
  updateEventService,
  deleteEventService,
} from "./event.service.js";
import AppError from "../../utils/AppError.js";

export const createEventController = async (
  req: AuthRequest,
  res: Response,
) => {
  const event = await createEventService(req.body, req.user!.id);

  res.status(201).json({
    success: true,
    message: "Event created successfully",
    data: event,
  });
};
export const getAllEventsController = async (
  req: AuthRequest,
  res: Response,
) => {
  const search = req.query.search as string | undefined;

  const events = await getAllEventsService(search);

  res.status(200).json({
    success: true,
    message: "Events retrieved successfully",
    data: events,
  });
};
export const getEventByIdController = async (
  req: AuthRequest,
  res: Response,
) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Invalid event ID", 400);
  }

  const event = await getEventByIdService(id);

  res.status(200).json({
    success: true,
    message: "Event retrieved successfully",
    data: event,
  });
};
export const updateEventController = async (
  req: AuthRequest,
  res: Response,
) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Invalid event ID", 400);
  }

  const event = await updateEventService(id, req.user!.id, req.body);

  res.status(200).json({
    success: true,
    message: "Event updated successfully",
    data: event,
  });
};
// Delete event controller

export const deleteEventController = async (
  req: AuthRequest,
  res: Response,
) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Invalid event ID", 400);
  }

  await deleteEventService(id, req.user!.id);

  res.status(200).json({
    success: true,
    message: "Event deleted successfully",
    data: null,
  });
};
