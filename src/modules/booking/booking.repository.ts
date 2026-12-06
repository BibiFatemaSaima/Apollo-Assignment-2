// Booking repository: database queries for bookings

import { pool } from "../../config/db.js";

export interface BookingData {
  id: number;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: string;
  status: "confirmed" | "cancelled";
  created_at: Date;
  updated_at: Date;
}

// Find an event by ID

export const findEventForBooking = async (eventId: number) => {
  const result = await pool.query(
    `SELECT id, title, date, price, available_seats, organizer_id
     FROM events
     WHERE id = $1`,
    [eventId],
  );

  return result.rows[0];
};

// Create a new booking

export const createBooking = async (
  eventId: number,
  attendeeId: number,
  ticketsBooked: number,
  totalPrice: number,
): Promise<BookingData> => {
  const result = await pool.query<BookingData>(
    `INSERT INTO bookings
      (event_id, attendee_id, tickets_booked, total_price, status)
     VALUES ($1, $2, $3, $4, 'confirmed')
     RETURNING *`,
    [eventId, attendeeId, ticketsBooked, totalPrice],
  );

  return result.rows[0]!;
};

// Get bookings of an attendee

export const getMyBookings = async (attendeeId: number) => {
  const result = await pool.query(
    `SELECT
       bookings.*,
       json_build_object(
         'id', events.id,
         'title', events.title,
         'description', events.description,
         'category', events.category,
         'date', events.date,
         'location', events.location,
         'price', events.price
       ) AS event
     FROM bookings
     JOIN events ON bookings.event_id = events.id
     WHERE bookings.attendee_id = $1
     ORDER BY bookings.created_at DESC`,
    [attendeeId],
  );

  return result.rows;
};
