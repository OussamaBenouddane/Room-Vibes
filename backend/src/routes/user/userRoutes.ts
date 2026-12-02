import express from "express";
import { makeGuest } from "./makeGuest.js";
import { User } from "../../models/userModel.js";
import validateUserInfo, { validateNewUser } from "./validation.js";
import { checkAuthStatus } from "../../middleware/middleware.js";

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

// Register a new user (password is hashed by the model's pre-save hook)
router.post("/register", async (req, res) => {
  try {
    const { userName, email, password } = req.body;
    const errors = await validateNewUser({ userName, email, password });

    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }

    const user = await User.create({ userName, email, password });
    req.session.userId = user._id;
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

    // Same response for "no such user" and "wrong password"
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ errors: ["Invalid credentials"] });
    }

    req.session.userId = user._id;
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ errors: ["Failed to login user"] });
  }
});

export default router;