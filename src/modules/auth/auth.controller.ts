// Auth controller: handle signup and login requests

import { Request, Response } from "express";
import { signupService, loginService } from "./auth.service.js";

export const signupController = async (req: Request, res: Response) => {
  const user = await signupService(req.body);

  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: user,
  });
};

export const loginController = async (req: Request, res: Response) => {
  const result = await loginService(req.body);

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: result,
  });
};
