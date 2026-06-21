import mongoose, { Document } from "mongoose";

export interface IPlaylist {
  playlistTitle: string;
  links: string[];
}

export interface IPlaylistDocument extends IPlaylist, Document {
  _id: mongoose.Types.ObjectId;
}

const playlistSchema = new mongoose.Schema<IPlaylistDocument>(
  {
    playlistTitle: {
      type: String,
      required: true,
    },
    links: [
      {
        type: String,
        required: true,
      },
    ],
  },
  {
    timestamps: true,
  },
);

export const Playlist = mongoose.model<IPlaylistDocument>(
  "Playlist",
  playlistSchema,
);
