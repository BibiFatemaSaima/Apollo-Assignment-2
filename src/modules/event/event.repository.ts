// Event repository: database queries for events

import { pool } from "../../config/db.js";

export interface EventData {
  id: number;
  title: string;
  description: string;
  category: string;
  date: Date;
  location: string;
  total_seats: number;
  available_seats: number;
  price: string;
  organizer_id: number;
}

export const createEvent = async (
  data: Omit<EventData, "id" | "available_seats">,
): Promise<EventData> => {
  const result = await pool.query<EventData>(
    `INSERT INTO events
      (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
     RETURNING *`,
    [
      data.title,
      data.description,
      data.category,
      data.date,
      data.location,
      data.total_seats,
      data.price,
      data.organizer_id,
    ],
  );

  return result.rows[0]!;
};

// Get all events from database

export const getAllEvents = async (search?: string) => {
  const result = await pool.query<EventData>(
    `SELECT * FROM events
     WHERE ($1::text IS NULL OR title ILIKE $1 OR description ILIKE $1)
     ORDER BY created_at DESC`,
    [search ? `%${search}%` : null],
  );

  return result.rows;
};

// Get a single event by ID

export const getEventById = async (id: number) => {
  const result = await pool.query(
    `SELECT
       events.*,
       json_build_object(
         'id', users.id,
         'name', users.name,
         'email', users.email
       ) AS organizer
     FROM events
     JOIN users ON events.organizer_id = users.id
     WHERE events.id = $1`,
    [id],
  );

  return result.rows[0];
};
// Get total confirmed tickets for an event

export const getConfirmedTicketsCount = async (
  eventId: number,
): Promise<number> => {
  const result = await pool.query(
    `SELECT COALESCE(SUM(tickets_booked), 0) AS total
     FROM bookings
     WHERE event_id = $1 AND status = 'confirmed'`,
    [eventId],
  );

  return Number(result.rows[0].total);
};
// Update an existing event

export type UpdateEventData = Partial<
  Pick<
    EventData,
    | "title"
    | "description"
    | "category"
    | "date"
    | "location"
    | "total_seats"
    | "price"
  >
>;

export const updateEvent = async (
  id: number,
  data: UpdateEventData,
  confirmedTickets: number,
): Promise<EventData | undefined> => {
  const result = await pool.query<EventData>(
    `UPDATE events
     SET
       title = COALESCE($1, title),
       description = COALESCE($2, description),
       category = COALESCE($3, category),
       date = COALESCE($4, date),
       location = COALESCE($5, location),
       total_seats = COALESCE($6, total_seats),
       available_seats = CASE
         WHEN $6::integer IS NOT NULL THEN $6::integer - $7
         ELSE available_seats
       END,
       price = COALESCE($8, price),
       updated_at = CURRENT_TIMESTAMP
     WHERE id = $9
     RETURNING *`,
    [
      data.title ?? null,
      data.description ?? null,
      data.category ?? null,
      data.date ?? null,
      data.location ?? null,
      data.total_seats ?? null,
      confirmedTickets,
      data.price ?? null,
      id,
    ],
  );

  return result.rows[0];
};
// Delete an event by ID

export const deleteEvent = async (id: number): Promise<void> => {
  await pool.query("DELETE FROM events WHERE id = $1", [id]);
};
