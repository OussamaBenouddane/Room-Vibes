import express from "express";
import { makeGuest } from "./makeGuest.js";
const router = express.Router();
// Continue as guest
router.post("/guest", async (req, res) => {
    try {
        const guestUser = await makeGuest();
        res.status(200).json(guestUser);
    }
    catch (error) {
        res.status(500).json({ error: "Failed to create guest user" });
    }
});
