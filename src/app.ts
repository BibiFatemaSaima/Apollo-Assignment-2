// Main Express application setup
import eventRoutes from "./modules/event/event.route.js";
import express from "express";
import cors from "cors";
import authRoutes from "./modules/auth/auth.route.js";
import errorMiddleware from "./middleware/error.middleware.js";
import bookingRoutes from "./modules/booking/booking.route.js";
const app = express();

app.use(cors());
app.use(express.json());

// API routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/events", eventRoutes);
app.use("/api/v1/bookings", bookingRoutes);
// Centralized error handler
app.use(errorMiddleware);

export default app;
