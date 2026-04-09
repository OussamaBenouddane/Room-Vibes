import mongoose from "mongoose";
const roomSchema = new mongoose.Schema({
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
}, {
    timestamps: true,
});
export const Room = mongoose.model("Room", roomSchema);
