import nc from "next-connect";
import db from "../../../utils/db";
import User from "../../../models/User";
import Coupon from "../../../models/Coupon";
import Cart from "../../../models/Cart";
import auth from "../../../middleware/auth";
import { isDemo } from "../../../utils/demo";
import * as demo from "../../../utils/demoStore";
import { finalPrice, isCouponActive } from "../../../utils/price";

const handler = nc().use(auth);

handler.post(async (req, res) => {
    try {
        await db.connectDb();
        const { coupon } = req.body;
        if (isDemo()) {
            return res.json(demo.applyCoupon(req.user, coupon));
        }
        const user = await User.findById(req.user);
        const checkCoupon = await Coupon.findOne({ coupon: String(coupon || "").trim().toUpperCase() });
        if (checkCoupon == null) {
            return res.status(400).json({ message: "Invalid Coupon." });
        }
        if (!isCouponActive(checkCoupon)) {
            return res.status(400).json({ message: "This coupon is not active." });
        }
        const cart = await Cart.findOne({ user: req.user });
        if (!cart) {
            return res.status(400).json({ message: "Your cart is empty." });
        }
        const { cartTotal } = cart;
        const totalAfterDiscount = finalPrice(cartTotal, checkCoupon.discount);
        
        await Cart.findOneAndUpdate(
            { user: user._id },
            { totalAfterDiscount },
            { new: true }
        );
        
        db.disconnectDb();

        return res.json({ totalAfterDiscount, discount: checkCoupon.discount });
    } catch (error) {
        res.status(error.status || 500).json({ message: error.message });
    }
});

export default handler;
