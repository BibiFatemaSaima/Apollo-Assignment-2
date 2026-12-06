// Event service: handle event business logic
import { deleteEvent } from "./event.repository.js";
import AppError from "../../utils/AppError.js";
import {
  createEvent,
  getAllEvents,
  getEventById,
  getConfirmedTicketsCount,
  updateEvent,
  type UpdateEventData,
} from "./event.repository.js";

interface CreateEventInput {
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  total_seats: number;
  price: number;
}

export const createEventService = async (
  data: CreateEventInput,
  organizerId: number,
) => {
  const event = await createEvent({
    ...data,
    date: new Date(data.date),
    price: String(data.price),
    organizer_id: organizerId,
  });

  return event;
};
export const getAllEventsService = async (search?: string) => {
  const events = await getAllEvents(search);

  return events;
};
export const getEventByIdService = async (id: number) => {
  const event = await getEventById(id);

  if (!event) {
    throw new AppError("Event not found", 404);
  }

  return event;
};
export const updateEventService = async (
  id: number,
  organizerId: number,
  data: Partial<{
    title: string;
    description: string;
    category: string;
    date: string;
    location: string;
    total_seats: number;
    price: number;
  }>,
) => {
  const event = await getEventById(id);

  if (!event) {
    throw new AppError("Event not found", 404);
  }

  if (event.organizer_id !== organizerId) {
    throw new AppError("You cannot update this event", 403);
  }

  const confirmedTickets = await getConfirmedTicketsCount(id);

  if (data.total_seats !== undefined && data.total_seats < confirmedTickets) {
    throw new AppError(
      "Total seats cannot be less than confirmed bookings",
      400,
    );
  }

  const { date, price, ...otherData } = data;

  const updateData: UpdateEventData = {
    ...otherData,
    ...(date !== undefined && { date: new Date(date) }),
    ...(price !== undefined && { price: String(price) }),
  };

  return updateEvent(id, updateData, confirmedTickets);
};
// Delete event after checking ownership and bookings

export const deleteEventService = async (id: number, organizerId: number) => {
  const event = await getEventById(id);

  if (!event) {
    throw new AppError("Event not found", 404);
  }

  if (event.organizer_id !== organizerId) {
    throw new AppError("You cannot delete this event", 403);
  }

  const confirmedTickets = await getConfirmedTicketsCount(id);

  if (confirmedTickets > 0) {
    throw new AppError("Cannot delete event with confirmed bookings", 400);
  }

  await deleteEvent(id);

  return;
};
