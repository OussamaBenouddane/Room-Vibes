import express from "express";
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
  } catch (error) {
    return res.status(500).json({ error: "Failed to create room" });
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