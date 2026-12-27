import mongoose from "mongoose";
import bcrypt from "bcrypt";
import User from "@/models/User";
import Category from "@/models/Category";
import SubCategory from "@/models/SubCategory";
import Product from "@/models/Product";
import { adminLogin, isAdminPath, normalizeLogin, visibleAdminLogin } from "@/utils/adminLogin";
import { addSampleProducts, ensureAdmin, sampleDocuments } from "@/utils/setupDatabase";
import { isDemo } from "@/utils/demo";

const env = process.env;
beforeEach(() => {
    process.env = { ...env, ADMIN_USERNAME: "Shop-Admin", ADMIN_PASSWORD: "test-password", SHOW_ADMIN_LOGIN: "true" };
    jest.spyOn(console, "log").mockImplementation(() => {});
    jest.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
    process.env = env;
    jest.restoreAllMocks();
});

const accountIs = (value) => jest.spyOn(User, "findOne").mockReturnValue({ select: () => ({ lean: async () => value }) });

test("the admin login is shown only on the way to the admin panel and only when switched on", () => {
    expect(visibleAdminLogin("/admin/dashboard")).toEqual({ username: "shop-admin", password: "test-password" });
    expect(visibleAdminLogin("/profile")).toBeNull();
    expect(isAdminPath("/administrator")).toBe(false);
    process.env.SHOW_ADMIN_LOGIN = "false";
    expect(visibleAdminLogin("/admin")).toBeNull();
    delete process.env.ADMIN_PASSWORD;
    expect(adminLogin()).toBeNull();
    expect(normalizeLogin("  Sara@Demo.com ")).toBe("sara@demo.com");
});

test("creates the admin with a hashed password when it is missing", async () => {
    accountIs(null);
    const update = jest.spyOn(User, "updateOne").mockResolvedValue({});
    await ensureAdmin();
    const [filter, change, options] = update.mock.calls[0];
    expect(filter).toEqual({ email: "shop-admin" });
    expect(options.upsert).toBe(true);
    expect(change.$setOnInsert.role).toBe("admin");
    expect(await bcrypt.compare("test-password", change.$setOnInsert.password)).toBe(true);
});

test("never changes an account that already exists", async () => {
    const update = jest.spyOn(User, "updateOne").mockResolvedValue({});
    accountIs({ role: "admin" });
    await ensureAdmin();
    accountIs({ role: "user" });
    await ensureAdmin();
    expect(update).not.toHaveBeenCalled();
});

test("sample products fit the database models and point at real categories", () => {
    const { categories, subCategories, products } = sampleDocuments();
    const ids = categories.map((c) => String(c._id));
    for (const [Model, docs] of [[Category, categories], [SubCategory, subCategories], [Product, products]]) {
        for (const doc of docs) expect(new Model(doc).validateSync()).toBeUndefined();
    }
    for (const doc of products) expect(ids).toContain(String(doc.category));
    for (const doc of subCategories) expect(ids).toContain(String(doc.parent));
});

test("sample products are not added to a shop that already has some", async () => {
    process.env.SEED_SAMPLE_PRODUCTS = "true";
    jest.spyOn(Product, "exists").mockResolvedValue({ _id: new mongoose.Types.ObjectId() });
    const insert = jest.spyOn(Category, "insertMany").mockResolvedValue([]);
    await addSampleProducts();
    expect(insert).not.toHaveBeenCalled();
});

test("a database address switches demo mode off", () => {
    process.env.DEMO_MODE = "true";
    delete process.env.MONGODB_URI;
    expect(isDemo()).toBe(true);
    process.env.MONGODB_URI = "mongodb://localhost/test";
    expect(isDemo()).toBe(false);
});
