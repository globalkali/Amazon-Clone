import sampleProducts from "./sampleProducts.json";

// Demo mode: lets the site run locally with built-in sample data and no database.
// Enabled only when DEMO_MODE=true and no MONGODB_URI is set. Never enable it in production:
// it serves fake data and has accounts with a publicly known password.
// The live, changeable copy of this data is in utils/demoStore.js.
export const isDemo = () => process.env.DEMO_MODE === "true" && !process.env.MONGODB_URI;

const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString();
const dateOnly = (n) => daysAgo(n).slice(0, 10);

const categories = {
    women: { _id: "c1", name: "women clothing", slug: "women-clothing" },
    shoes: { _id: "c2", name: "shoes", slug: "shoes" },
    beauty: { _id: "c3", name: "Beauty", slug: "beauty" },
    kids: { _id: "c4", name: "Kids", slug: "kids" },
};

export const demoCategories = Object.values(categories).map((c) => ({ ...c, updatedAt: daysAgo(1) }));

export const demoSubCategories = [
    { _id: "s1", name: "Dresses", slug: "dresses", parent: "c1", updatedAt: daysAgo(1) },
    { _id: "s2", name: "Jackets", slug: "jackets", parent: "c1", updatedAt: daysAgo(2) },
    { _id: "s3", name: "Sneakers", slug: "sneakers", parent: "c2", updatedAt: daysAgo(3) },
    { _id: "s4", name: "Skin Care", slug: "skin-care", parent: "c3", updatedAt: daysAgo(4) },
];

const byId = (list, id) => list.find((item) => item._id === id);

// Real products with photos, from Amazon.com. Stock numbers are made up.
export const demoProducts = sampleProducts.map(({ category, subCategory, ...product }, i) => ({
    _id: `p${i + 1}`,
    ...product,
    category: byId(Object.values(categories), category),
    subCategories: subCategory ? [byId(demoSubCategories, subCategory)] : [],
    questions: [],
    reviews: [],
    rating: product.source.rating || 0, // used for sorting and the "4 stars & up" filter
    numberReviews: 0,
    shipping: 0,
    createdAt: daysAgo(i + 1),
    updatedAt: daysAgo(i + 1),
}));

export const demoUsers = [
    { _id: "u1", name: "Demo Admin", email: "admin@demo.com", role: "admin", createdAt: daysAgo(30) },
    { _id: "u2", name: "Sara Khan", email: "sara@demo.com", role: "user", createdAt: daysAgo(12) },
    { _id: "u3", name: "Ali Raza", email: "ali@demo.com", role: "user", createdAt: daysAgo(6) },
    { _id: "u4", name: "Mina Shah", email: "mina@demo.com", role: "user", createdAt: daysAgo(2) },
];

const statuses = ["Not Processed", "Processing", "Dispatched", "Completed", "Cancelled"];

export const demoOrders = Array.from({ length: 9 }, (_, i) => ({
    _id: `demo${String(104832 + i * 7919).padStart(18, "0")}`,
    user: { name: demoUsers[1 + (i % 3)].name, email: demoUsers[1 + (i % 3)].email },
    total: 40 + i * 37,
    isPaid: i % 3 !== 2,
    status: statuses[i % 5],
    createdAt: daysAgo(i % 7),
}));

export const demoCoupons = [
    { _id: "k1", coupon: "WELCOME10", discount: 10, startDate: dateOnly(10), endDate: dateOnly(-30) },
    { _id: "k2", coupon: "SUMMER25", discount: 25, startDate: dateOnly(90), endDate: dateOnly(30) },
    { _id: "k3", coupon: "BLACKFRI", discount: 40, startDate: dateOnly(-20), endDate: dateOnly(-25) },
];
