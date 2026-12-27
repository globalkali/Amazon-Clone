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
        const { cart } = req.body;
        if (isDemo()) {
            demo.saveCart(req.user, cart);
            return res.json({ message: "cart Items succesfully added.", status: true });
        }
        let products = [];
        let user = await User.findById(req.user);
        let exisiting_cart = await Cart.findOne({ user: user._id });
        if (exisiting_cart) {
            const res = await exisiting_cart.deleteOne();
        }

        for (let i = 0; i < cart.length; i++) {
            let dbProduct = await Product.findById(cart[i]._id).lean();
            let subProduct = dbProduct.subProducts[cart[i].style];
            let tempProduct = {};
            tempProduct.name = dbProduct.name;
            tempProduct.product = dbProduct._id;
            tempProduct.color = {
                color: cart[i].color.color,
                image: cart[i].color.image,
            };
            tempProduct.image = subProduct.images[0].url;
            tempProduct.qty = Number(cart[i].qty);
            tempProduct.size = cart[i].size;
            let price = Number(
                subProduct.sizes.find((p) => p.size == cart[i].size).price
            );
            tempProduct.price = finalPrice(price, subProduct.discount);

            products.push(tempProduct);
        }
        let cartTotal = 0;
        for (let i = 0; i < products.length; i++) {
            cartTotal = cartTotal + products[i].price * products[i].qty;
        }
        await new Cart({
            products,
            cartTotal: cartTotal.toFixed(2),
            user: user._id,
        }).save();
        db.disconnectDb();

        return res
            .status(200)
            .json({ message: "cart Items succesfully added.", status: true });
    } catch (error) {
        return res.status(error.status || 500).json({ message: error.message, status: false });
    }
});

export default handler;
