// Booking service: handle booking business logic

import {
  findEventForBooking,
  createBooking,
    getMyBookings,
  findBookingForCancellation,
  cancelBooking,

} from "./booking.repository.js";
import AppError from "../../utils/AppError.js";

// Create a new booking

export const createBookingService = async (
  eventId: number,
  attendeeId: number,
  ticketsBooked: number,
) => {
  if (!Number.isInteger(ticketsBooked) || ticketsBooked <= 0) {
    throw new AppError("Tickets booked must be a positive integer", 400);
  }

  const event = await findEventForBooking(eventId);

  if (!event) {
    throw new AppError("Event not found", 404);
  }

  if (event.organizer_id === attendeeId) {
    throw new AppError("Organizer cannot book their own event", 400);
  }

  if (new Date(event.date).getTime() <= Date.now()) {
    throw new AppError("Cannot book a past event", 400);
  }

  if (event.available_seats < ticketsBooked) {
    throw new AppError("Not enough available seats", 400);
  }

  const totalPrice = Number(event.price) * ticketsBooked;

  const booking = await createBooking(
    eventId,
    attendeeId,
    ticketsBooked,
    totalPrice,
  );

  if (!booking) {
    throw new AppError("Not enough available seats", 400);
  }

  return booking;
};

// Get bookings of the logged-in attendee

export const getMyBookingsService = async (attendeeId: number) => {
  return await getMyBookings(attendeeId);
};

// Cancel a booking

export const cancelBookingService = async (
  bookingId: number,
  attendeeId: number
) => {
  const booking = await findBookingForCancellation(bookingId);

  if (!booking) {
    throw new AppError("Booking not found", 404);
  }

  if (booking.attendee_id !== attendeeId) {
    throw new AppError("You cannot cancel this booking", 403);
  }

  if (booking.status === "cancelled") {
    throw new AppError("Booking is already cancelled", 409);
  }

  if (new Date(booking.event_date).getTime() <= Date.now()) {
    throw new AppError("Cannot cancel booking for a past event", 400);
  }

  await cancelBooking(
    bookingId,
    booking.event_id,
    booking.tickets_booked
  );

  return {
    id: bookingId,
    status: "cancelled",
  };
};
