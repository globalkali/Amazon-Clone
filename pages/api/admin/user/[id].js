import nc from "next-connect";
import requireAdmin from "../../../../middleware/admin";
import { isDemo } from "../../../../utils/demo";
import * as demo from "../../../../utils/demoStore";
import db from "../../../../utils/db";
import User from "../../../../models/User";
import { validateRoleChange } from "../../../../utils/validators/user";

const handler = nc().use(requireAdmin);

// Promote or demote a user. Admins cannot change their own role.
handler.put(async (req, res) => {
    try {
        const { role } = req.body;
        const error = validateRoleChange({
            actorId: req.user,
            targetId: req.query.id,
            role,
        });
        if (error) {
            return res.status(400).json({ message: error });
        }
        await db.connectDb();
        const user = isDemo() ? demo.updateUser(req.query.id, { role }) : await User.findByIdAndUpdate(req.query.id, { role }, { new: true }).select("name email role");
        if (!user) {
            return res.status(404).json({ message: "User not found." });
        }
        return res.json({ message: `${user.name} is now ${role === "admin" ? "an admin" : "a regular user"}.`, user });
    } catch (error) {
        return res.status(error.status || 500).json({ message: error.message });
    }
});

export default handler;
