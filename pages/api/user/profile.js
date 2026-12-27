import nc from "next-connect";
import db from "../../../utils/db";
import User from "../../../models/User";
import auth from "../../../middleware/auth";
import { isDemo } from "../../../utils/demo";
import * as demo from "../../../utils/demoStore";

const handler = nc().use(auth);

// Change the signed-in user's display name.
handler.put(async (req, res) => {
    try {
        const name = String(req.body.name || "").trim();
        if (name.length < 2 || name.length > 40) {
            return res.status(400).json({ message: "Name must be between 2 and 40 characters." });
        }
        if (isDemo()) {
            demo.updateUser(req.user, { name });
        } else {
            await db.connectDb();
            await User.updateOne({ _id: req.user }, { name });
        }
        return res.json({ message: "Your name has been updated.", name });
    } catch (error) {
        return res.status(error.status || 500).json({ message: error.message });
    }
});

export default handler;
