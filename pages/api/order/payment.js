import nc from "next-connect";
import db from "../../../utils/db";
import Order from "../../../models/Order";
import auth from "../../../middleware/auth";
import { isDemo } from "../../../utils/demo";
import * as demo from "../../../utils/demoStore";

const handler = nc().use(auth);

handler.put(async (req, res) => {
    try {
        await db.connectDb();
        const {id} = req.body;
        if (isDemo()) {
            return res.json(demo.payOrder(id, req.user));
        }

        const result = await Order.findOneAndUpdate(
            { _id: id, user: req.user }, // only your own order
            { isPaid: true },
            { new: true }
        ).populate("user", "name email image");
        if (!result) {
            return res.status(404).json({ message: "Order not found." });
        }
        db.disconnectDb();
            // console.log('res api > ', result)
        return res.json(result);
    } catch (error) {
        res.status(error.status || 500).json({ message: error.message });
    }
});

export default handler;
