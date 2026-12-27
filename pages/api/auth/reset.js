import nc from "next-connect";
import db from "../../../utils/db";
import User from "../../../models/User";
import bcrypt from "bcrypt";
import { readPasswordResetToken } from "../../../utils/tokens";
import { isDemo } from "../../../utils/demo";
import * as demo from "../../../utils/demoStore";

const handler = nc();

handler.put(async (req, res) => {
    try {
        const { token, password } = req.body;
        // The id must come from the signed link, never from the browser.
        const userId = readPasswordResetToken(token);
        if (!userId) {
            return res.status(400).json({ message: "This reset link is invalid or has expired." });
        }
        if (!password || password.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters." });
        }
        if (isDemo()) {
            const user = await demo.setPassword(userId, password);
            return res.json({ email: user.email, message: "password successfully reset." });
        }
        await db.connectDb();
        const user = await User.findByIdAndUpdate(userId, { password: await bcrypt.hash(password, 12) });
        if (!user) {
            return res.status(400).json({ message: "this account doesn't exist." });
        }
        res.json({ email: user.email, message: "password successfully reset." });
    } catch (error) {
        res.status(error.status || 500).json({ message: error.message });
    }
});

export default handler;
