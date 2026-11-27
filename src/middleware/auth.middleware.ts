// Authentication and authorization middleware

import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { env } from "../config/env.js";
import AppError from "../utils/AppError.js";

export interface AuthRequest extends Request {
  user?: {
    id: number;
    role: "attendee" | "organizer";
  };
}

export const authenticate = (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      throw new AppError("Authentication required", 401);
    }

    const token = authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : authHeader;

    if (!token) {
      throw new AppError("Invalid token", 401);
    }

    const decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;

    if (
      typeof decoded === "string" ||
      typeof decoded.id !== "number" ||
      !["attendee", "organizer"].includes(decoded.role)
    ) {
      throw new AppError("Invalid token", 401);
    }

    req.user = {
      id: decoded.id,
      role: decoded.role,
    };

    next();
  } catch (error) {
    if (error instanceof AppError) {
      next(error);
    } else {
      next(new AppError("Invalid or expired token", 401));
    }
  }
};

export const authorize = (...roles: ("attendee" | "organizer")[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError("Access forbidden", 403));
    }

    next();
  };
};
