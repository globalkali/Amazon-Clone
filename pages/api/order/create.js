import nc from "next-connect";
import db from "../../../utils/db";
import User from "../../../models/User";
import Cart from "../../../models/Cart";
import Order from "../../../models/Order";
import auth from "../../../middleware/auth";
import { isDemo } from "../../../utils/demo";
import * as demo from "../../../utils/demoStore";

const handler = nc().use(auth);

handler.post(async (req, res) => {
    try {
        await db.connectDb();
        if (isDemo()) {
            return res.json({ order_id: demo.createOrder(req.user, req.body)._id });
        }
        const {
            shippingAddress,
            paymentMethod,
            couponApplied,
        } = req.body;
        const user = await User.findById(req.user);
        const cart = await Cart.findOne({ user: req.user });
        if (!cart) {
            return res.status(400).json({ message: "Your cart is empty." });
        }
        const newOrder = await new Order({
            user: user._id,
            products: cart.products,
            shippingAddress,
            paymentMethod,
            // Prices come from the saved cart, never from the browser.
            total: cart.totalAfterDiscount ?? cart.cartTotal,
            totalBeforeDiscount: cart.cartTotal,
            couponApplied: cart.totalAfterDiscount != null ? couponApplied : "",
        }).save();
        db.disconnectDb();

        return res.json({ order_id: newOrder._id });
    } catch (error) {
        res.status(error.status || 500).json({ message: error.message });
    }
});

export default handler;
