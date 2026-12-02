import express from "express";
import mongoose from "mongoose";
import { isLoggedIn } from "../../middleware/middleware.js";
import { User } from "../../models/userModel.js";
import { Playlist } from "../../models/playlistModel.js";
import { Room } from "../../models/roomModel.js";

const router = express.Router();

router.post("/create", isLoggedIn, async (req, res) => {
  try {
    const { playlistName, roomId } = req.body;
    const userId = req.session.userId;

    const name = typeof playlistName === "string" ? playlistName.trim() : "";

    if (!name) {
      return res.status(400).json({
        error: "Playlist name is required",
      });
    }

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

    // Reject duplicate names within this room (case-insensitive, so
    // "Chill" and "chill" count as the same playlist).
    const duplicate = await Playlist.exists({
      _id: { $in: room.playlists },
      playlistTitle: name,
    }).collation({ locale: "en", strength: 2 });

    if (duplicate) {
      return res.status(409).json({
        error: "A playlist with this name already exists in this room",
      });
    }

    const playlist = await Playlist.create({
      playlistTitle: name,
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

/* ───────────── Creator-only deletes ───────────── */

// Broadcasts to everyone in the room when initSocket's io has been
// registered with `app.set("io", io)`; silently does nothing otherwise.
const emitToRoom = (
  req: express.Request,
  roomId: string,
  event: string,
  payload: unknown,
) => {
  req.app.get("io")?.to(roomId).emit(event, payload);
};

// Loads the room and makes sure the caller is the one who created it.
// Sends the error response itself and returns null when they aren't.
const getRoomAsCreator = async (
  req: express.Request,
  res: express.Response,
  roomId: string,
) => {
  const userId = req.session.userId;

  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return null;
  }
  if (!mongoose.isValidObjectId(roomId)) {
    res.status(404).json({ error: "Room not found" });
    return null;
  }

  const room = await Room.findById(roomId);

  if (!room) {
    res.status(404).json({ error: "Room not found" });
    return null;
  }
  if (room.createdBy?.toString() !== userId.toString()) {
    res.status(403).json({ error: "Only the room creator can do that" });
    return null;
  }
  return room;
};

// Tells every client in the room that nothing is playing any more.
const broadcastPlaybackStopped = (
  req: express.Request,
  roomId: string,
  playbackState: unknown,
  memberCount: number,
) => {
  emitToRoom(req, roomId, "playback:sync", playbackState);
  emitToRoom(req, roomId, "playback:votes", {
    count: 0,
    needed: Math.max(1, Math.ceil(memberCount / 2)),
  });
};

// Delete a whole playlist
router.delete("/:roomId/:playlistId", isLoggedIn, async (req, res) => {
  try {
    const { roomId, playlistId } = req.params;
    const room = await getRoomAsCreator(req, res, roomId);
    if (!room) return;

    if (
      !mongoose.isValidObjectId(playlistId) ||
      !room.playlists.some((id) => id.toString() === playlistId)
    ) {
      return res.status(404).json({ error: "Playlist not found" });
    }

    room.playlists = room.playlists.filter(
      (id) => id.toString() !== playlistId,
    );

    if (room.activePlaylist?.toString() === playlistId) {
      room.activePlaylist = undefined;
    }

    // If this playlist is what the room is watching, stop playback.
    const wasPlaying =
      room.playbackState?.playlistId?.toString() === playlistId;
    if (wasPlaying) {
      room.playbackState = {
        playlistId: undefined,
        currentLink: null,
        startedAt: null,
        isPlaying: false,
      };
      room.skipVotes = [];
    }

    await room.save();
    await Playlist.findByIdAndDelete(playlistId);

    emitToRoom(req, roomId, "playlist:deleted", { playlistId });
    if (wasPlaying)
      broadcastPlaybackStopped(
        req,
        roomId,
        room.playbackState,
        room.members.length,
      );

    return res.status(200).json({ playlistId });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to delete playlist" });
  }
});

// Delete one video from a playlist. Videos are plain strings (and can
// repeat), so the client sends the index plus the link it saw there; if
// they no longer match, the playlist changed underneath them.
router.delete(
  "/:roomId/:playlistId/videos/:index",
  isLoggedIn,
  async (req, res) => {
    try {
      const { roomId, playlistId } = req.params;
      const index = Number(req.params.index);
      const link = typeof req.query.link === "string" ? req.query.link : "";

      const room = await getRoomAsCreator(req, res, roomId);
      if (!room) return;

      if (
        !mongoose.isValidObjectId(playlistId) ||
        !room.playlists.some((id) => id.toString() === playlistId)
      ) {
        return res.status(404).json({ error: "Playlist not found" });
      }

      const playlist = await Playlist.findById(playlistId);
      if (!playlist) {
        return res.status(404).json({ error: "Playlist not found" });
      }

      if (
        !Number.isInteger(index) ||
        index < 0 ||
        playlist.links[index] !== link
      ) {
        return res
          .status(409)
          .json({
            error: "This playlist just changed. Refresh and try again.",
          });
      }

      playlist.links.splice(index, 1);
      await playlist.save();

      const wasPlaying =
        room.playbackState?.playlistId?.toString() === playlistId &&
        room.playbackState?.currentLink === link;

      if (wasPlaying) {
        room.playbackState = {
          playlistId: room.playbackState.playlistId,
          currentLink: null,
          startedAt: null,
          isPlaying: false,
        };
        room.skipVotes = [];
        await room.save();
      }

      emitToRoom(req, roomId, "video:deleted", { playlistId, index, link });
      if (wasPlaying)
        broadcastPlaybackStopped(
          req,
          roomId,
          room.playbackState,
          room.members.length,
        );

      return res.status(200).json({ playlistId, index });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Failed to delete video" });
    }
  },
);

export default router;