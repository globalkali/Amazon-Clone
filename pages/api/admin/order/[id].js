import nc from "next-connect";
import requireAdmin from "../../../../middleware/admin";
import { isDemo } from "../../../../utils/demo";
import * as demo from "../../../../utils/demoStore";
import db from "../../../../utils/db";
import Order from "../../../../models/Order";
import { isValidOrderStatus } from "../../../../utils/validators/order";

const handler = nc().use(requireAdmin);

// Change an order's status. Completing an order stamps deliveredAt.
handler.put(async (req, res) => {
    try {
        const { status } = req.body;
        if (!isValidOrderStatus(status)) {
            return res.status(400).json({ message: "Invalid order status." });
        }
        if (isDemo()) {
            return res.json({ message: `Order status changed to ${status}.`, order: demo.setOrderStatus(req.query.id, status) });
        }
        await db.connectDb();
        const order = await Order.findById(req.query.id);
        if (!order) {
            return res.status(404).json({ message: "Order not found." });
        }
        order.status = status;
        if (status === "Completed") {
            order.deliveredAt = new Date();
        }
        await order.save();
        return res.json({ message: `Order status changed to ${status}.`, order });
    } catch (error) {
        return res.status(error.status || 500).json({ message: error.message });
    }
});

export default handler;
