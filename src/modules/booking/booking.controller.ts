// Booking controller: handle booking requests and responses

import type { Response, NextFunction } from "express";
import type { AuthRequest } from "../../middleware/auth.middleware.js";
import {
  cancelBookingService,
  createBookingService,
  getMyBookingsService,
} from "./booking.service.js";
import AppError from "../../utils/AppError.js";

// Create booking controller

export const createBookingController = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { event_id, tickets_booked } = req.body;

    const eventId = Number(event_id);
    const ticketsBooked = Number(tickets_booked);

    if (
      !Number.isInteger(eventId) ||
      eventId <= 0 ||
      !Number.isInteger(ticketsBooked) ||
      ticketsBooked <= 0
    ) {
      throw new AppError("Invalid booking data", 400);
    }

    const booking = await createBookingService(
      eventId,
      req.user!.id,
      ticketsBooked,
    );

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

// Get my bookings controller

export const getMyBookingsController = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const bookings = await getMyBookingsService(req.user!.id);

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

// Cancel booking controller

export const cancelBookingController = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const bookingId = Number(req.params.id);

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      throw new AppError("Invalid booking ID", 400);
    }

    const booking = await cancelBookingService(bookingId, req.user!.id);

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};
