// Auth repository: database queries for users

import { pool } from "../../config/db.js";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: "attendee" | "organizer";
}

interface UserWithPassword extends AuthUser {
  password: string;
}

export const findUserByEmail = async (
  email: string,
): Promise<UserWithPassword | undefined> => {
  const result = await pool.query<UserWithPassword>(
    "SELECT id, name, email, password, role FROM users WHERE email = $1",
    [email],
  );

  return result.rows[0];
};

export const createUser = async (
  name: string,
  email: string,
  password: string,
  role: "attendee" | "organizer",
): Promise<AuthUser> => {
  const result = await pool.query<AuthUser>(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role`,
    [name, email, password, role],
  );

  return result.rows[0]!;
};
