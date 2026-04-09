import mongoose from "mongoose";
import bcrypt from "bcrypt";
const userSchema = new mongoose.Schema({
    userName: {
        required: true,
        type: String,
        unique: true,
    },
    email: {
        type: String,
        unique: true,
        sparse: true,
    },
    password: {
        type: String,
    },
    isGuest: {
        type: Boolean,
        default: false,
    },
    rooms: [
        {
            type: mongoose.Types.ObjectId,
            ref: "Room",
        },
    ],
}, {
    timestamps: true,
});
userSchema.methods.comparePassword = async function (candidatePassword) {
    if (!this.password)
        return false;
    return bcrypt.compare(candidatePassword, this.password);
};
export const User = mongoose.model("User", userSchema);
