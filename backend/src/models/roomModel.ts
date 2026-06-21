import mongoose from "mongoose";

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
  },
  {
    timestamps: true,
  }
);

export const Room = mongoose.model<IRoomDocument>("Room", roomSchema);