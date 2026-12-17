// Booking repository: database queries and transactions for bookings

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

// Create a booking and decrease available seats

export const createBooking = async (
  eventId: number,
  attendeeId: number,
  ticketsBooked: number,
  totalPrice: number,
): Promise<BookingData | undefined> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const eventResult = await client.query(
      `SELECT available_seats
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [eventId],
    );

    const event = eventResult.rows[0];

    if (!event || event.available_seats < ticketsBooked) {
      await client.query("ROLLBACK");
      return undefined;
    }

    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [ticketsBooked, eventId],
    );

    const bookingResult = await client.query<BookingData>(
      `INSERT INTO bookings
        (event_id, attendee_id, tickets_booked, total_price, status)
       VALUES ($1, $2, $3, $4, 'confirmed')
       RETURNING *`,
      [eventId, attendeeId, ticketsBooked, totalPrice],
    );

    await client.query("COMMIT");

    return bookingResult.rows[0]!;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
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

// Find a booking for cancellation

export const findBookingForCancellation = async (bookingId: number) => {
  const result = await pool.query(
    `SELECT
       bookings.id,
       bookings.attendee_id,
       bookings.event_id,
       bookings.event_id,
bookings.tickets_booked,
bookings.status,
       bookings.status,
       events.date AS event_date
     FROM bookings
     JOIN events ON bookings.event_id = events.id
     WHERE bookings.id = $1`,
    [bookingId],
  );

  return result.rows[0];
};

// Cancel a booking and restore available seats

export const cancelBooking = async (
  bookingId: number,
  eventId: number,
  ticketsBooked: number,
): Promise<void> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    await client.query(
      `UPDATE bookings
       SET status = 'cancelled',
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1`,
      [bookingId],
    );

    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [ticketsBooked, eventId],
    );

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
