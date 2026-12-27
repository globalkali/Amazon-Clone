import bcrypt from "bcrypt";
import mongoose from "mongoose";
import User from "../models/User";
import Category from "../models/Category";
import SubCategory from "../models/SubCategory";
import Product from "../models/Product";
import { adminLogin } from "./adminLogin";
import { demoCategories, demoSubCategories, demoProducts } from "./demo";

// Creates the admin account once. An account that already exists is never changed,
// so a new password set from the profile page is kept.
export const ensureAdmin = async () => {
    const login = adminLogin();
    if (!login) return;
    const existing = await User.findOne({ email: login.username }).select("role").lean();
    if (existing) {
        if (existing.role !== "admin") console.warn("ADMIN_USERNAME belongs to a customer account, so no admin was created.");
        return;
    }
    await User.updateOne(
        { email: login.username },
        { $setOnInsert: { name: "Admin", password: await bcrypt.hash(login.password, 12), role: "admin", emailVerified: true } },
        { upsert: true }
    );
    console.log("Admin account created.");
};

// The sample shop with real database ids in place of the short demo ids.
export const sampleDocuments = () => {
    const ids = {};
    const idFor = (key) => (ids[key] ||= new mongoose.Types.ObjectId());
    return {
        categories: demoCategories.map(({ _id, name, slug }) => ({ _id: idFor(_id), name, slug })),
        subCategories: demoSubCategories.map(({ _id, name, slug, parent }) => ({ _id: idFor(_id), name, slug, parent: idFor(parent) })),
        products: demoProducts.map(({ _id, category, subCategories, createdAt, updatedAt, ...product }) => ({
            ...product,
            category: idFor(category._id),
            subCategories: subCategories.map((s) => idFor(s._id)),
        })),
    };
};

// Fills an empty shop so the home page is not blank. Does nothing once there is any product or category.
export const addSampleProducts = async () => {
    if (process.env.SEED_SAMPLE_PRODUCTS !== "true") return;
    if ((await Product.exists({})) || (await Category.exists({}))) return;
    const { categories, subCategories, products } = sampleDocuments();
    await Category.insertMany(categories);
    await SubCategory.insertMany(subCategories);
    await Product.insertMany(products);
    console.log(`Added ${products.length} sample products.`);
};

export const setupDatabase = async () => {
    await ensureAdmin();
    await addSampleProducts();
};
