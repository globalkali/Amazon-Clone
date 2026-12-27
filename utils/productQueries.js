import Category from "../models/Category";
import Product from "../models/Product";
import SubCategory from "../models/SubCategory";
import db from "./db";
import { isDemo } from "./demo";
import { store } from "./demoStore";
import { searchProducts } from "./search";

const withCategories = (query) =>
    query.populate({ path: "category", model: Category, select: "name slug" }).populate({ path: "subCategories", model: SubCategory, select: "name slug" });

// Reads every product's searchable text. Fine for a shop of a few thousand products; use a search index beyond that.
export const findProducts = async (text, category) => {
    let all;
    if (isDemo()) all = store().products;
    else {
        await db.connectDb();
        all = await withCategories(Product.find()).select("-reviews -questions").lean();
    }
    return searchProducts(category ? all.filter((p) => String(p.category?._id) === String(category)) : all, text);
};

export const popularProducts = async (limit) => {
    if (isDemo()) return [...store().products].sort((a, b) => b.rating - a.rating).slice(0, limit);
    await db.connectDb();
    return withCategories(Product.find()).select("-reviews -questions").sort({ rating: -1, _id: 1 }).limit(limit).lean();
};

export const productsBySlug = async (slugs) => {
    let found;
    if (isDemo()) found = store().products.filter((p) => slugs.includes(p.slug));
    else {
        await db.connectDb();
        found = await Product.find({ slug: { $in: slugs } }).select("-reviews -questions").lean();
    }
    return slugs.map((slug) => found.find((p) => p.slug === slug)).filter(Boolean);
};

export const allCategories = async () => {
    if (isDemo()) return store().categories;
    await db.connectDb();
    return Category.find().select("name slug").sort({ name: 1 }).lean();
};
