// Auth service: signup, login, password hashing and JWT

import bcrypt from "bcrypt";
import jwt, { SignOptions } from "jsonwebtoken";
import { env } from "../../config/env.js";
import AppError from "../../utils/AppError.js";
import { findUserByEmail, createUser } from "./auth.repository.js";

type UserRole = "attendee" | "organizer";

export const signupService = async (data: {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
}) => {
  const existingUser = await findUserByEmail(data.email);

  if (existingUser) {
    throw new AppError("Email already exists", 409);
  }

  const hashedPassword = await bcrypt.hash(data.password, 10);
  const role = data.role || "attendee";

  const user = await createUser(data.name, data.email, hashedPassword, role);

  return user;
};

export const loginService = async (data: {
  email: string;
  password: string;
}) => {
  const user = await findUserByEmail(data.email);

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  const isPasswordMatched = await bcrypt.compare(data.password, user.password);

  if (!isPasswordMatched) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = jwt.sign(
    {
      id: user.id,
      role: user.role,
    },
    env.JWT_SECRET,
    {
     expiresIn: env.JWT_EXPIRES_IN as NonNullable<SignOptions["expiresIn"]>,
    },
  );

  const { password, ...safeUser } = user;

  return {
    token,
    user: safeUser,
  };
};
