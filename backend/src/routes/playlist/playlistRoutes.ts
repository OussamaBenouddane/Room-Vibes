import express from "express";
import { isLoggedIn } from "../../middleware/middleware.js";
import { User } from "../../models/userModel.js";
import { Playlist } from "../../models/playlistModel.js";
import { Room } from "../../models/roomModel.js";

const router = express.Router();

router.post("/create", isLoggedIn, async (req, res) => {
  try {
    const { playlistName, roomId } = req.body;
    const userId = req.session.userId;

    if (!userId) {
      return res.status(401).json({
        error: "Not authenticated",
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        error: "User not found",
      });
    }

    if (user.isGuest) {
      return res.status(401).json({
        error: "Log in to create a playlist",
      });
    }

    const room = await Room.findById(roomId);

    if (!room) {
      return res.status(404).json({
        error: "Room not found",
      });
    }

    const playlist = await Playlist.create({
      playlistTitle: playlistName,
    });

    room.playlists.push(playlist._id);

    await room.save();

    return res.status(201).json({
      playlist,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      error: "Internal server error",
    });
  }
});

export default router;
