import nc from "next-connect";
import db from "../../../utils/db";
import Product from "../../../models/Product";
import User from "../../../models/User";
import Cart from "../../../models/Cart";
import auth from "../../../middleware/auth";
import { isDemo } from "../../../utils/demo";
import * as demo from "../../../utils/demoStore";
import { finalPrice } from "../../../utils/price";

const handler = nc().use(auth);

handler.post(async (req, res) => {
    try {
        await db.connectDb();
        if (isDemo()) {
            return res.json(demo.refreshCart(req.body.products));
        }
        const promises = req.body.products.map( async(p) => {
            const productDb = await Product.findById(p._id).lean();
            const subProduct = productDb?.subProducts[p.style];
            const size = subProduct?.sizes.find((x) => x.size == p.size);
            if (!size) return null; // no longer sold
            const originalPrice = Number(size.price);
            const quantity = Number(size.qty);
            const discount = Number(subProduct.discount);
            return {
                ...p,
                priceBefore: originalPrice,
                price: finalPrice(originalPrice, discount),
                quantity: quantity,
                shippingFee: productDb.shipping,
            }
        });
        const data = (await Promise.all(promises)).filter(Boolean);
        db.disconnectDb();

        return res
            .status(200)
            .json(data);
    } catch (error) {
        return res.status(error.status || 500).json({ message: error.message, status: false });
    }
});

export default handler;
