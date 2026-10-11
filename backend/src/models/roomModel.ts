import mongoose from "mongoose";

interface IPlaybackState {
  playlistId?: mongoose.Types.ObjectId;
  currentLink?: string | null;
  startedAt?: Date | null;
  isPlaying: boolean;
}

interface IRoomDocument extends mongoose.Document {
  _id: mongoose.Types.ObjectId;
  roomName: string;
  createdBy: mongoose.Types.ObjectId;
  allowGuests: boolean;
  maxUploads: number;
  uploadCoolDown: number;
  members: mongoose.Types.ObjectId[];
  playlists: mongoose.Types.ObjectId[];
  activePlaylist?: mongoose.Types.ObjectId;
  playbackState: IPlaybackState;
  skipVotes: mongoose.Types.ObjectId[];
}

const roomSchema = new mongoose.Schema<IRoomDocument>(
  {
    roomName: {
      required: true,
      type: String,
      unique: true,
    },
    createdBy: {
      type: mongoose.Types.ObjectId,
      ref: "User",
    },
    allowGuests: {
      type: Boolean,
      default: false,
    },
    maxUploads: {
      type: Number,
      default: 5,
    },
    uploadCoolDown: {
      type: Number,
      default: 60,
    },
    members: [
      {
        type: mongoose.Types.ObjectId,
        ref: "User",
      },
    ],
    playlists: [
      {
        type: mongoose.Types.ObjectId,
        ref: "Playlist",
      },
    ],
    activePlaylist: {
      type: mongoose.Types.ObjectId,
      ref: "Playlist",
    },
    // Tracks what's currently playing for the room so a newly-joined
    // client can seek to the right position instead of starting at 0.
    playbackState: {
      playlistId: { type: mongoose.Types.ObjectId, ref: "Playlist" },
      currentLink: { type: String, default: null },
      startedAt: { type: Date, default: null },
      isPlaying: { type: Boolean, default: false },
    },
    // Users who have voted to skip the currently playing video.
    // Cleared any time the video changes.
    skipVotes: [
      {
        type: mongoose.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  {
    timestamps: true,
  }
);

export const Room = mongoose.model<IRoomDocument>("Room", roomSchema);