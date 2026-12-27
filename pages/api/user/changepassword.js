import nc from "next-connect";
import db from "../../../utils/db";
import User from "../../../models/User";
import auth from "../../../middleware/auth";
import { isDemo } from "../../../utils/demo";
import * as demo from "../../../utils/demoStore";
import bcrypt from "bcrypt";

const handler = nc().use(auth);

handler.put(async (req, res) => {
    try {
        await db.connectDb();
        const { current_password, new_password } = req.body;
        if (!new_password || new_password.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters." });
        }
        if (isDemo()) {
            await demo.changePassword(req.user, current_password, new_password);
            return res.json({ message: "Password has been changed successfully." });
        }
        const user = await User.findById(req.user);
        const crypted_password = await bcrypt.hash(new_password, 12);
        // if user login with social media
        if (!user.password) {
            await user.updateOne({
                password: crypted_password,
            });
            return res
                .status(200)
                .json({
                    message:
                        "we noticed that you are using a social login, so we added a password to login in the future.",
                });
        }
        const isMatch = await bcrypt.compare(current_password, user.password);
        if (!isMatch) {
            return res
                .status(400)
                .json({ message: "current password is wrong!" });
        }

        await user.updateOne({
            password: crypted_password,
        });
        db.disconnectDb();
        return res
            .status(200)
            .json({ message: "Password has been changed successfully." });
    } catch (error) {
        res.status(error.status || 500).json({ message: error.message });
    }
});

export default handler;
