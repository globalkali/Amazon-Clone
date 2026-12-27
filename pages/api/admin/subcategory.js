import nc from "next-connect";
import requireAdmin from "../../../middleware/admin";
import { isDemo } from "../../../utils/demo";
import * as demo from "../../../utils/demoStore";
import db from "../../../utils/db";
import SubCategory from "../../../models/SubCategory";
import slugify from "slugify";

const handler = nc().use(requireAdmin);

handler.post( async( req, res) => {
    try {
        const { name, parent } = req.body;
        if (isDemo()) {
            return res.json({ message: `SubCategory ${name} has been created successfully.`, subCategory: demo.addSubCategory(name, parent) });
        }
        await db.connectDb();
        const test = await SubCategory.findOne( { name });
        if(test) {
           return res.status(400).json({ message: "SubCategory already exist, Try a different name."})
        }

        await new SubCategory({ name, parent, slug: slugify(name)}).save();

        db.disconnectDb();
        res.json({
            message: `SubCategory ${name} has been created successfully.`,
            subCategory: await SubCategory.find({}).sort({ updatedAt: -1 })
        })

        
    } catch (error) {
        db.disconnectDb();
        res.status(error.status || 500).json({ message: error.message })
    }
})

handler.get( async(req, res) => {
    try {
        const { category } = req.query;
        
        if(!category) {
            return res.json([])
        }
        if (isDemo()) {
            return res.json(demo.store().subCategories.filter((s) => s.parent === category));
        }
        await db.connectDb();
        const results = await SubCategory.find({ parent: category }).select("name");
        db.disconnectDb();
        return res.json(results);
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})


export default handler;