import nc from "next-connect";
import db from "../../../utils/db";
import User from "../../../models/User";
import auth from "../../../middleware/auth";
import { isDemo } from "../../../utils/demo";
import * as demo from "../../../utils/demoStore";

const handler = nc().use(auth);

handler.put(async (req, res) => {
    try {
        await db.connectDb();
        const { paymentMethod } = req.body;
        if (isDemo()) {
            return res.json({ paymentMethod: demo.updateUser(req.user, { defaultPaymentMethod: paymentMethod }).defaultPaymentMethod });
        }
        // console.log("back pay . ", req.body);
        const user = await User.findById(req.user);
        await user.updateOne(
            {
                defaultPaymentMethod: paymentMethod,
            },
            { returnOriginal: false }
        );
        db.disconnectDb();
        return res.json({ paymentMethod });
    } catch (error) {
        return res.status(error.status || 500).json({ message: error.message });
    }
});

export default handler;
