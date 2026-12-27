import nc from "next-connect";
import requireAdmin from "../../../../middleware/admin";
import { isDemo } from "../../../../utils/demo";
import * as demo from "../../../../utils/demoStore";
import db from "../../../../utils/db";
import Coupon from "../../../../models/Coupon";
import { validateCoupon } from "../../../../utils/validators/coupon";

const handler = nc().use(requireAdmin);

handler.put(async (req, res) => {
    try {
        await db.connectDb();
        const existing = isDemo()
            ? demo.store().coupons.find((c) => c._id === req.query.id)
            : await Coupon.findById(req.query.id);
        if (!existing) {
            return res.status(404).json({ message: "Coupon not found." });
        }
        const merged = {
            coupon: req.body.coupon ?? existing.coupon,
            startDate: req.body.startDate ?? existing.startDate,
            endDate: req.body.endDate ?? existing.endDate,
            discount: req.body.discount ?? existing.discount,
        };
        const errors = validateCoupon(merged);
        if (errors.length) {
            return res.status(400).json({ message: errors.join(" ") });
        }
        if (isDemo()) {
            return res.json({ message: "Coupon updated successfully.", coupons: demo.saveCoupon(req.query.id, merged) });
        }
        existing.set(merged);
        await existing.save();
        return res.json({
            message: "Coupon updated successfully.",
            coupons: await Coupon.find({}).sort({ createdAt: -1 }),
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ message: "Coupon code already exists." });
        }
        return res.status(error.status || 500).json({ message: error.message });
    }
});

handler.delete(async (req, res) => {
    try {
        if (isDemo()) {
            return res.json({ message: "Coupon deleted.", coupons: demo.deleteCoupon(req.query.id) });
        }
        await db.connectDb();
        const deleted = await Coupon.findByIdAndDelete(req.query.id);
        if (!deleted) {
            return res.status(404).json({ message: "Coupon not found." });
        }
        return res.json({
            message: "Coupon deleted.",
            coupons: await Coupon.find({}).sort({ createdAt: -1 }),
        });
    } catch (error) {
        return res.status(error.status || 500).json({ message: error.message });
    }
});

export default handler;
