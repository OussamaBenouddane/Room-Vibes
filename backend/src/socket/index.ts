import { Server } from "socket.io";
import { Server as HttpServer } from "http";
import { Room } from "../models/roomModel.js";
import { Playlist } from "../models/playlistModel.js";

const YOUTUBE_ID_REGEX =
  /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/;

function extractYouTubeId(link: string): string | null {
  const match = link.match(YOUTUBE_ID_REGEX);
  return match ? match[1] : null;
}

export function initSocket(httpServer: HttpServer) {
  const io = new Server(httpServer, {
    cors: { origin: process.env.FRONTEND_URL, credentials: true },
  });

  io.on("connection", (socket) => {
    socket.on("join-room", async (roomId: string) => {
      try {
        socket.join(roomId);
        socket.data.roomId = roomId;

        const room = await Room.findById(roomId).lean();
        if (!room) return;

        // Send the current playback state only to the socket that just
        // joined, so a new viewer's player can seek to the right spot.
        socket.emit("playback:sync", {
          playlistId: room.playbackState?.playlistId ?? null,
          currentLink: room.playbackState?.currentLink ?? null,
          startedAt: room.playbackState?.startedAt ?? null,
          isPlaying: room.playbackState?.isPlaying ?? false,
        });

        const membersCount = room.members?.length ?? 0;
        socket.emit("playback:votes", {
          count: room.skipVotes?.length ?? 0,
          needed: Math.max(1, Math.ceil(membersCount / 2)),
        });
      } catch (err) {
        console.error("join-room error:", err);
      }
    });

    socket.on("playlist:add", ({ roomId, playlist }) => {
      socket.to(roomId).emit("playlist:added", playlist);
    });

    // Adds a video link to a playlist and immediately broadcasts it to
    // everyone in the room (including the sender), so the UI updates
    // without waiting on a query refetch.
    socket.on(
      "video:add",
      async ({
        roomId,
        playlistId,
        link,
      }: {
        roomId: string;
        playlistId: string;
        link: string;
      }) => {
        try {
          const videoId = extractYouTubeId(link);
          if (!videoId) {
            socket.emit("video:add-error", {
              message: "That doesn't look like a valid YouTube link.",
            });
            return;
          }

          const playlist = await Playlist.findByIdAndUpdate(
            playlistId,
            { $push: { links: link } },
            { new: true }
          );
          if (!playlist) return;

          io.to(roomId).emit("video:added", { playlistId, link });
        } catch (err) {
          console.error("video:add error:", err);
        }
      }
    );

    // Explicitly start playing a given video (e.g. user clicks a video
    // in the playlist). Resets skip votes since it's a new video.
    socket.on(
      "playback:play",
      async ({
        roomId,
        playlistId,
        link,
      }: {
        roomId: string;
        playlistId: string;
        link: string;
      }) => {
        try {
          const room = await Room.findByIdAndUpdate(
            roomId,
            {
              playbackState: {
                playlistId,
                currentLink: link,
                startedAt: new Date(),
                isPlaying: true,
              },
              skipVotes: [],
            },
            { new: true }
          );
          if (!room) return;

          io.to(roomId).emit("playback:sync", room.playbackState);
          io.to(roomId).emit("playback:votes", {
            count: 0,
            needed: Math.max(1, Math.ceil(room.members.length / 2)),
          });
        } catch (err) {
          console.error("playback:play error:", err);
        }
      }
    );

    // A member votes to skip the current video. Once votes reach a
    // majority of room members, advance automatically.
    socket.on(
      "playback:vote-next",
      async ({ roomId, userId }: { roomId: string; userId: string }) => {
        try {
          if (!userId) return;
          const room = await Room.findById(roomId);
          if (!room) return;

          const alreadyVoted = room.skipVotes.some(
            (id) => id.toString() === userId
          );
          if (!alreadyVoted) {
            room.skipVotes.push(userId as any);
            await room.save();
          }

          const needed = Math.max(1, Math.ceil(room.members.length / 2));

          if (room.skipVotes.length >= needed) {
            await advanceToNext(io, room);
          } else {
            io.to(roomId).emit("playback:votes", {
              count: room.skipVotes.length,
              needed,
            });
          }
        } catch (err) {
          console.error("playback:vote-next error:", err);
        }
      }
    );

    // A client's player naturally reached the end of the video. Only
    // advance if the reported link still matches what the room thinks
    // is playing — protects against duplicate "ended" events from
    // multiple viewers.
    socket.on(
      "playback:ended",
      async ({ roomId, link }: { roomId: string; link: string }) => {
        try {
          const room = await Room.findById(roomId);
          if (!room) return;
          if (room.playbackState?.currentLink !== link) return;

          await advanceToNext(io, room);
        } catch (err) {
          console.error("playback:ended error:", err);
        }
      }
    );

    socket.on("disconnect", () => {
      // No-op for now. If you want votes to un-count when a voter
      // leaves, track userId per socket and pull it from skipVotes here.
    });
  });

  return io;
}

async function advanceToNext(io: Server, room: any) {
  const state = room.playbackState;
  if (!state?.playlistId) return;

  const playlist = await Playlist.findById(state.playlistId).lean();
  const links: string[] = playlist?.links ?? [];

  const currentIndex = links.findIndex((l) => l === state.currentLink);
  const nextLink = currentIndex >= 0 ? links[currentIndex + 1] ?? null : null;

  room.playbackState = {
    playlistId: state.playlistId,
    currentLink: nextLink,
    startedAt: nextLink ? new Date() : null,
    isPlaying: !!nextLink,
  };
  room.skipVotes = [];
  await room.save();

  const roomId = room._id.toString();
  io.to(roomId).emit("playback:sync", room.playbackState);
  io.to(roomId).emit("playback:votes", {
    count: 0,
    needed: Math.max(1, Math.ceil(room.members.length / 2)),
  });
}