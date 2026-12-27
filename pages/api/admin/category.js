import nc from "next-connect";
import requireAdmin from "../../../middleware/admin";
import { isDemo } from "../../../utils/demo";
import * as demo from "../../../utils/demoStore";
import db from "../../../utils/db";
import Category from "../../../models/Category";
import slugify from "slugify";

const handler = nc().use(requireAdmin);

handler.post( async( req, res) => {
    try {
        const { name } = req.body;
        if (isDemo()) {
            return res.json({ message: `Category ${name} has been created successfully.`, categories: demo.addCategory(name) });
        }
        await db.connectDb();
        const test = await Category.findOne( { name });
        if(test) {
           return res.status(400).json({ message: "Category already exist, Try a different name."})
        }

        await new Category({ name, slug: slugify(name)}).save();

        db.disconnectDb();
        res.json({
            message: `Category ${name} has been created successfully.`,
            categories: await Category.find({}).sort({ updatedAt: -1 })
        })

        
    } catch (error) {
        db.disconnectDb();
        res.status(error.status || 500).json({ message: error.message })
    }
})


export default handler;