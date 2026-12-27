import nc from "next-connect";
import requireAdmin from "../../../../middleware/admin";
import { isDemo } from "../../../../utils/demo";
import * as demo from "../../../../utils/demoStore";
import db from "../../../../utils/db";
import Coupon from "../../../../models/Coupon";
import { validateCoupon } from "../../../../utils/validators/coupon";

const handler = nc().use(requireAdmin);

handler.get(async (req, res) => {
    try {
        if (isDemo()) {
            return res.json({ coupons: demo.store().coupons });
        }
        await db.connectDb();
        return res.json({ coupons: await Coupon.find({}).sort({ createdAt: -1 }) });
    } catch (error) {
        return res.status(error.status || 500).json({ message: error.message });
    }
});

handler.post(async (req, res) => {
    try {
        const { coupon, startDate, endDate, discount } = req.body;
        const errors = validateCoupon({ coupon, startDate, endDate, discount });
        if (errors.length) {
            return res.status(400).json({ message: errors.join(" ") });
        }
        if (isDemo()) {
            return res.status(201).json({ message: "Coupon created successfully.", coupons: demo.saveCoupon(null, { coupon, startDate, endDate, discount }) });
        }
        await db.connectDb();
        await new Coupon({ coupon, startDate, endDate, discount }).save();
        return res.status(201).json({
            message: "Coupon created successfully.",
            coupons: await Coupon.find({}).sort({ createdAt: -1 }),
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ message: "Coupon code already exists." });
        }
        return res.status(error.status || 500).json({ message: error.message });
    }
});

export default handler;
