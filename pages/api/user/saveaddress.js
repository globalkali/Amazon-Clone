import nc from "next-connect";
import db from "../../../utils/db";
import User from "../../../models/User"
import auth from "../../../middleware/auth";
import { isDemo } from "../../../utils/demo";
import * as demo from "../../../utils/demoStore";

const handler = nc().use(auth);

handler.post( async (req, res) => {     
    try {
        await db.connectDb();
        const {address, user_id } = req.body;
        if (isDemo()) {
            return res.json({ address: demo.addAddress(req.user, address) });
        }
                // console.log('user > ', user, 'user.address > ', user.address)
        const user = await User.findByIdAndUpdate(req.user, {
            $push: {
                address: address,
            }
        }, {new: true})
        db.disconnectDb();
        res.json({address: user.address});
    } catch (error) {
        res.status(error.status || 500).json({ message: error.message })
    }
});

export default handler;