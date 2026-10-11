import express from "express";
import mongoose from "mongoose";
import { Room } from "../../models/roomModel.js";
import { User } from "../../models/userModel.js";
import { isLoggedIn } from "../../middleware/middleware.js";

const router = express.Router();

router.get("/me", isLoggedIn, async (req, res) => {
  const userId = req.session.userId;
  const user = await User.findById(userId).select("-password");
  const userRooms = user?.rooms;
  if (!userRooms || userRooms.length === 0) {
    return res.status(200).json({ rooms: [] });
  }

  try {
    const roomResults = await Promise.all(
      userRooms.map((roomId) => Room.findById(roomId)),
    );
    const rooms = roomResults.filter((room) => room !== null);
    return res.status(200).json({ rooms });
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch rooms" });
  }
});

// Create a Room
router.post("/create", isLoggedIn, async (req, res) => {
  try {
    const { name, allowGuests, maxUploads, uploadCoolDown } = req.body;
    const userId = req.session.userId;
    if (!userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    if (user.isGuest) {
      return res.status(401).json({ error: "Log in to create a room" });
    }
    const room = await Room.create({
      roomName: name,
      createdBy: userId,
      allowGuests: allowGuests,
      maxUploads: maxUploads,
      uploadCoolDown: uploadCoolDown,
      playlists: [],
      members: [userId],
      activePlaylist: undefined,
    });
    user.rooms.push(room._id);

    await user.save();
    return res.status(200).json({ room });
  } catch (error: any) {
    // roomName is unique in the schema
    if (error?.code === 11000) {
      return res
        .status(409)
        .json({ error: "A room with that name already exists" });
    }
    return res.status(500).json({ error: "Failed to create room" });
  }
});

// Join a room
router.post("/:roomId/join", isLoggedIn, async (req, res) => {
  try {
    const { roomId } = req.params;
    const userId = req.session.userId;

    if (!userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    if (!mongoose.isValidObjectId(roomId)) {
      return res.status(404).json({ error: "Room not found" });
    }

    const [user, room] = await Promise.all([
      User.findById(userId),
      Room.findById(roomId),
    ]);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    if (!room) {
      return res.status(404).json({ error: "Room not found" });
    }

    const alreadyMember = room.members.some(
      (id) => id.toString() === userId.toString(),
    );

    if (!alreadyMember && user.isGuest && !room.allowGuests) {
      return res.status(403).json({ error: "This room doesn't allow guests" });
    }

    // $addToSet is idempotent, so joining twice (or two requests racing)
    // never creates duplicates, and it repairs a missing user.rooms entry.
    await Promise.all([
      Room.updateOne({ _id: room._id }, { $addToSet: { members: user._id } }),
      User.updateOne({ _id: user._id }, { $addToSet: { rooms: room._id } }),
    ]);

    return res
      .status(200)
      .json({ room: { _id: room._id, roomName: room.roomName } });
  } catch (error) {
    return res.status(500).json({ error: "Failed to join room" });
  }
});

// Get a room info
router.get("/:roomId", isLoggedIn, async (req, res) => {
  try {
    const roomId = req.params.roomId;
    const userId = req.session.userId;

    const room = await Room.findById(roomId)
      .populate("members", "userName avatar")
      .populate("createdBy", "userName avatar")
      .populate("playlists");

    if (!room) {
      return res.status(404).json({ error: "Room not found" });
    }

    if (
      userId &&
      !room.members.some(
        (member: any) => member._id.toString() === userId.toString(),
      )
    ) {
      return res
        .status(401)
        .json({ error: "You're not a member of this room" });
    }

    return res.status(200).json({ room });
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch room" });
  }
});

export default router;