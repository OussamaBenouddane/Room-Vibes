import cron from "node-cron";
import { User } from "./models/userModel.js";
import { Room } from "./models/roomModel.js";
cron.schedule("0 3 * * *", async () => {
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    // Find old guest users
    const oldGuests = await User.find({
        isGuest: true,
        createdAt: { $lt: oneDayAgo }
    });
    const oldGuestIds = oldGuests.map(u => u._id);
    // Remove guest users from rooms
    await Room.updateMany({ members: { $in: oldGuestIds } }, { $pull: { members: { $in: oldGuestIds } } });
    // Delete old guest users
    await User.deleteMany({ _id: { $in: oldGuestIds } });
});
