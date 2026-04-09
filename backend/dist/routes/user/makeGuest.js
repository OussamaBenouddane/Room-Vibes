import crypto from 'crypto';
import { User } from '../../models/userModel.js';
export async function makeGuest() {
    const id = crypto.randomUUID().slice(0, 8);
    const guestUser = await User.create({
        userName: `Guest_${id}`,
        isGuest: true
    });
    return guestUser;
}
