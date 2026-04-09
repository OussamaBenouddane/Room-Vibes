import express from "express";
import { makeGuest } from "./makeGuest.js";
import { User } from "../../models/userModel.js";
import validateUserInfo, { validateNewUser } from "./validation.js";
import { checkAuthStatus } from "./middleware.js";

const router = express.Router();

// Check auth status
router.get("/check", checkAuthStatus);

// Continue as guest
router.post("/guest", async (req, res) => {
  try {
    const guestUser = await makeGuest();
    req.session.userId = guestUser._id;
    res.status(200).json(guestUser);
  } catch (error) {
    res.status(500).json({ error: "Failed to create guest user" });
  }
});

// Register a new user
router.post("/register", async (req, res) => {
  try {
    const { userName, email, password } = req.body;
    const errors = await validateNewUser({ userName, email, password });

    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }

    const user = await User.create({ userName, email, password });
    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ error: "Failed to register user" });
  }
});

// Login route
router.post("/login", async (req, res) => {
  try {
    const { userName, password } = req.body;
    const errors = await validateUserInfo({ userName, password });

    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }

    const user = await User.findOne({ userName });
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    if (user.password !== password) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    req.session.userId = user._id;
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ error: "Failed to login user" });
  }
})

export default router;
