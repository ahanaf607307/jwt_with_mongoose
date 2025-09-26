import bcrypt from "bcrypt";
import express, { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { JwtPayload } from "../interfaces/users.interface";
import { User } from "../models/users.model";
export const userRoutes = express.Router();

const generateToken = (payload: object): string => {
  return jwt.sign(payload, process.env.JWT_SECRET as string, {
    expiresIn: process.env.EXPIRESIN || "1h",
  });
};
// 2nd we need to create a middleware ->

export const verifyToken = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided" });
  }

  const token = authHeader.split(" ")[1];

  jwt.verify(
    token as string,
    process.env.JWT_SECRET as string,
    (err, decoded) => {
      if (err) {
        return res.status(401).json({ message: "Invalid or expired token" });
      }

      (req as any).user = decoded as JwtPayload;
      next();
    }
  );
};

// 3rd we need to create sign up post route ,
userRoutes.post("/sign-up", async (req: Request, res: Response) => {
  const { firstName, lastName, email, password } = req.body;

  const existingUser = await User.findOne({ email });

  if (existingUser)
    return res
      .status(400)
      .json({ status: 400, message: "User already exists" });

  try {
    const hashedPassword = await (bcrypt as any).hash(password, 10);
    const user = new User({
      firstName,
      lastName,
      email,
      password: hashedPassword,
    });
    console.log("user data", user);
    const postData = await user.save();
    console.log("post data ", postData);

    res.status(201).json({ status: 201, message: "User created successfully" });
  } catch (error) {
    res.status(200).json({
      message: "User Created Failed",
      status: 404,
      error: (error as any).message,
    });
  }
});

// 4th we need to create a sign in route > ,

userRoutes.post("/sign-in", async (req: Request, res: Response) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Incorrect password" });
    }

    const token = generateToken({ id: user._id, email: user.email });

    return res
      .status(200)
      .json({ status: 200, message: "Login successful", token });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Login failed. Please try again later.",
    });
  }
});

// 5th we need to create profile route to pass user data -> ,

userRoutes.get("/profile", verifyToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id; // Consider using a proper interface

    const user = await User.findById(userId).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      status: 200,
      message: "Profile getting successfully",
      data: user,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to getting profile data",
      error: (error as any).message,
    });
  }
});
