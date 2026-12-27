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
        const { product_id, style } = req.body;
        if (isDemo()) {
            demo.addToWishlist(req.user, product_id, style);
            return res.json({ message: "Product successfully added to your wishlist." });
        }
        // console.log("back pay . ", req.body);
        const user = await User.findById(req.user);
        const exist = user.whishlist.find((x) => x.product == product_id && x.style == style);
        if(exist) {
            return res.status(400).json({ message: "Product already exists in your wishlist" })
        }
        await user.updateOne({
            $push:{
                whishlist: {
                    product: product_id,
                    style,
                }
            }
        })
        db.disconnectDb();
        return res.status(200).json({ message: "Product successfully added to your wishlist." });
    } catch (error) {
        return res.status(error.status || 500).json({ message: error.message });
    }
});

handler.delete(async (req, res) => {
    try {
        const { id } = req.body;
        if (isDemo()) {
            demo.removeFromWishlist(req.user, id);
        } else {
            await db.connectDb();
            await User.updateOne({ _id: req.user }, { $pull: { whishlist: { _id: id } } });
        }
        return res.json({ message: "Product removed from your wishlist." });
    } catch (error) {
        return res.status(error.status || 500).json({ message: error.message });
    }
});

export default handler;
