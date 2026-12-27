// In-memory data for demo mode (see utils/demo.js). It behaves like the database
// while the server runs and resets when the server restarts.
import bcrypt from "bcrypt";
import { randomBytes } from "crypto";
import { demoCategories, demoSubCategories, demoProducts, demoUsers, demoOrders, demoCoupons } from "./demo";
import { finalPrice, isCouponActive, listedPrice } from "./price";
import { adminLogin } from "./adminLogin";

export const DEMO_PASSWORD = "demo1234";
const DEFAULT_IMAGE = "/assets/images/user-image-default.jpg";

const clone = (value) => JSON.parse(JSON.stringify(value));
const same = (a, b) => String(a) === String(b);
const money = (value) => Number(Number(value).toFixed(2));
export const newId = () => randomBytes(12).toString("hex");

// Error with an HTTP status, so API routes can answer with the right code.
export const fail = (status, message) => Object.assign(new Error(message), { status });

const seed = () => {
    const password = bcrypt.hashSync(DEMO_PASSWORD, 8);
    const users = clone(demoUsers).map((u) => ({
        ...u,
        password,
        image: DEFAULT_IMAGE,
        defaultPaymentMethod: "",
        address: [],
        whishlist: [],
    }));
    const admin = adminLogin();
    if (admin) Object.assign(users[0], { name: "Admin", email: admin.username, password: bcrypt.hashSync(admin.password, 8) });
    const products = clone(demoProducts);
    const orders = clone(demoOrders).map((order, i) => {
        const user = users[1 + (i % 3)];
        const product = products[i % products.length];
        const sub = product.subProducts[0];
        const qty = 1 + (i % 3);
        const price = finalPrice(sub.sizes[0].price, sub.discount);
        const [firstName, lastName] = user.name.split(" ");
        return {
            ...order,
            user: { _id: user._id, name: user.name, email: user.email, image: user.image },
            products: [{ _id: `line${i}`, product: product._id, name: product.name, image: sub.images[0].url, size: sub.sizes[0].size, qty, color: sub.color, price }],
            shippingAddress: { firstName, lastName, phoneNumber: "0000000000", address1: "1 Demo Street", address2: "", city: "Demo City", state: "Demo State", zipCode: "00000", country: "Demo Country" },
            paymentMethod: i % 2 ? "cash" : "paypal",
            total: money(price * qty),
            totalBeforeDiscount: money(price * qty),
            couponApplied: "",
        };
    });
    return { users, products, orders, carts: {}, coupons: clone(demoCoupons), categories: clone(demoCategories), subCategories: clone(demoSubCategories) };
};

// Pages and API routes are bundled separately, so the data lives on globalThis.
export const store = () => {
    if (!globalThis.__amazonDemoStore) globalThis.__amazonDemoStore = seed();
    return globalThis.__amazonDemoStore;
};

/* ---------- users ---------- */
export const findUserByEmail = (email) =>
    store().users.find((u) => u.email.toLowerCase() === String(email || "").trim().toLowerCase());

export const findUserById = (id) => store().users.find((u) => same(u._id, id));

const requireUser = (id) => {
    const user = findUserById(id);
    if (!user) throw fail(401, "Please sign in again.");
    return user;
};

export const publicUser = ({ password, ...user }) => clone(user);

export const createUser = async ({ name, email, password }) => {
    if (findUserByEmail(email)) throw fail(400, "This email already exists.");
    const user = {
        _id: newId(),
        name: name.trim(),
        email: email.trim(),
        password: await bcrypt.hash(password, 8),
        role: "user",
        image: DEFAULT_IMAGE,
        defaultPaymentMethod: "",
        address: [],
        whishlist: [],
        createdAt: new Date().toISOString(),
    };
    store().users.push(user);
    return user;
};

export const setPassword = async (id, password) => {
    const user = requireUser(id);
    user.password = await bcrypt.hash(password, 8);
    return user;
};

export const changePassword = async (id, current, next) => {
    const user = requireUser(id);
    if (!(await bcrypt.compare(current || "", user.password))) throw fail(400, "Current password is wrong.");
    await setPassword(id, next);
};

export const updateUser = (id, changes) => publicUser(Object.assign(requireUser(id), changes));

export const addAddress = (id, address) => {
    const user = requireUser(id);
    user.address.push({ ...address, _id: newId(), active: user.address.length === 0 });
    return clone(user.address);
};

export const activateAddress = (id, addressId) => {
    const user = requireUser(id);
    user.address.forEach((a) => (a.active = same(a._id, addressId)));
    return clone(user.address);
};

export const removeAddress = (id, addressId) => {
    const user = requireUser(id);
    user.address = user.address.filter((a) => !same(a._id, addressId));
    return clone(user.address);
};

/* ---------- products ---------- */
export const findProduct = (id) => store().products.find((p) => same(p._id, id));

export const findProductBySlug = (slug) => {
    const product = store().products.find((p) => p.slug === slug);
    return product ? clone(product) : null;
};

export const relatedProducts = (product) =>
    clone(store().products.filter((p) => same(p.category?._id, product.category?._id) && !same(p._id, product._id)).slice(0, 10));

export const addReview = (productId, userId, body) => {
    const user = requireUser(userId);
    const product = findProduct(productId);
    if (!product) throw fail(404, "Product not found.");
    const fields = { review: body.review, rating: Number(body.rating), size: body.size, fit: body.fit, images: body.images || [], style: body.style };
    const existing = product.reviews.find((r) => same(r.reviewBy._id, userId));
    if (existing) Object.assign(existing, fields);
    else product.reviews.push({ _id: newId(), ...fields, likes: [], reviewBy: { _id: user._id, name: user.name, image: user.image }, createdAt: new Date().toISOString() });
    product.numberReviews = product.reviews.length;
    product.rating = product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length;
    return clone(product.reviews).reverse();
};

const listOf = (value) => (value ? String(value).toLowerCase().split("_").filter(Boolean) : []);
const unique = (values) => [...new Set(values.filter(Boolean))];
const startsWithAny = (values, wanted) =>
    wanted.length === 0 || values.some((v) => wanted.some((w) => String(v).toLowerCase().startsWith(w)));

const sorters = {
    popular: (a, b) => b.rating - a.rating || b.subProducts[0].sold - a.subProducts[0].sold,
    newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
    topSelling: (a, b) => b.subProducts[0].sold - a.subProducts[0].sold,
    topReviewed: (a, b) => b.rating - a.rating,
    priceHighToLow: (a, b) => listedPrice(b) - listedPrice(a),
    priceLowToHight: (a, b) => listedPrice(a) - listedPrice(b),
};

// Same filters as the database query in pages/browse.tsx.
export const browseProducts = (query, pageSize, foundIds) => {
    const { products, categories, subCategories } = store();
    const inCategory = products.filter((p) => !query.category || same(p.category?._id, query.category));
    const [min, max] = query.price ? String(query.price).split("_") : [];
    const detail = (p) => p.details.map((d) => d.value);
    const sizesOf = (p) => p.subProducts.flatMap((s) => s.sizes);
    const matches = inCategory.filter(
        (p) =>
            (!foundIds || foundIds.includes(p._id)) &&
            startsWithAny([p.brand], listOf(query.brand)) &&
            startsWithAny(detail(p), listOf(query.style)) &&
            startsWithAny(detail(p), listOf(query.material)) &&
            startsWithAny(detail(p), listOf(query.gender)) &&
            startsWithAny(sizesOf(p).map((s) => s.size), listOf(query.size)) &&
            startsWithAny(p.subProducts.map((s) => s.color.color), listOf(query.color)) &&
            listedPrice(p) >= (Number(min) || 0) &&
            listedPrice(p) <= (Number(max) || Infinity) &&
            (query.shipping !== "0" || Number(p.shipping) === 0) &&
            p.rating >= (Number(query.rating) || 0)
    );
    if (sorters[query.sort]) matches.sort(sorters[query.sort]);
    else if (foundIds) matches.sort((a, b) => foundIds.indexOf(a._id) - foundIds.indexOf(b._id));
    const page = Math.max(1, Number(query.page) || 1);
    const named = (name) => unique(inCategory.flatMap((p) => p.details.filter((d) => d.name === name).map((d) => d.value)));
    return clone({
        categories,
        subCategories: subCategories.map((s) => ({ ...s, parent: categories.find((c) => same(c._id, s.parent)) || null })),
        products: matches.slice(pageSize * (page - 1), pageSize * page),
        sizes: unique(inCategory.flatMap((p) => sizesOf(p).map((s) => s.size))),
        colors: unique(inCategory.flatMap((p) => p.subProducts.map((s) => s.color.color))),
        brands: unique(inCategory.map((p) => p.brand)),
        styles: named("Style"),
        materials: named("Material"),
        paginationCount: Math.ceil(matches.length / pageSize),
        totalProducts: matches.length,
    });
};

/* ---------- cart, coupons, wishlist ---------- */
const lineFor = (item) => {
    const product = findProduct(item._id);
    const sub = product?.subProducts[item.style || 0];
    const size = sub?.sizes.find((s) => same(s.size, item.size));
    if (!size) throw fail(400, `${item.name || "This product"} is no longer available.`);
    return { product, sub, size };
};

export const refreshCart = (items = []) =>
    items.flatMap((item) => {
        let line;
        try {
            line = lineFor(item);
        } catch {
            return []; // no longer sold
        }
        const { product, sub, size } = line;
        return { ...item, priceBefore: Number(size.price), price: finalPrice(size.price, sub.discount), quantity: Number(size.qty), shippingFee: product.shipping };
    });

export const saveCart = (userId, items = []) => {
    requireUser(userId);
    if (items.length === 0) throw fail(400, "Your cart is empty.");
    const products = items.map((item) => {
        const { product, sub, size } = lineFor(item);
        const qty = Number(item.qty);
        if (!Number.isInteger(qty) || qty < 1) throw fail(400, "Please choose a valid quantity.");
        if (qty > Number(size.qty)) throw fail(400, `Only ${size.qty} of ${product.name} left in stock.`);
        return { _id: newId(), product: product._id, name: product.name, image: sub.images[0].url, size: size.size, qty, color: { color: sub.color.color, image: sub.color.image }, price: finalPrice(size.price, sub.discount) };
    });
    const cart = { _id: newId(), user: userId, products, cartTotal: money(products.reduce((sum, p) => sum + p.price * p.qty, 0)) };
    store().carts[userId] = cart;
    return clone(cart);
};

export const getCart = (userId) => (store().carts[userId] ? clone(store().carts[userId]) : null);

export const applyCoupon = (userId, code) => {
    const cart = store().carts[userId];
    if (!cart) throw fail(400, "Your cart is empty.");
    const coupon = store().coupons.find((c) => c.coupon === String(code || "").trim().toUpperCase());
    if (!coupon) throw fail(400, "Invalid coupon.");
    if (!isCouponActive(coupon)) throw fail(400, "This coupon is not active.");
    return { totalAfterDiscount: finalPrice(cart.cartTotal, coupon.discount), discount: coupon.discount, coupon: coupon.coupon };
};

export const addToWishlist = (userId, productId, style = 0) => {
    const user = requireUser(userId);
    if (!findProduct(productId)) throw fail(404, "Product not found.");
    if (user.whishlist.some((w) => same(w.product, productId) && same(w.style, style))) {
        throw fail(400, "Product already exists in your wishlist");
    }
    user.whishlist.push({ _id: newId(), product: productId, style: String(style) });
};

export const removeFromWishlist = (userId, itemId) => {
    const user = requireUser(userId);
    user.whishlist = user.whishlist.filter((w) => !same(w._id, itemId));
};

export const getWishlist = (userId) =>
    clone(requireUser(userId).whishlist.map((w) => ({ ...w, product: findProduct(w.product) || null })));

/* ---------- orders ---------- */
const findOrder = (id) => {
    const order = store().orders.find((o) => same(o._id, id));
    if (!order) throw fail(404, "Order not found.");
    return order;
};

export const createOrder = (userId, { shippingAddress, paymentMethod, couponApplied }) => {
    const user = requireUser(userId);
    const cart = store().carts[userId];
    if (!cart) throw fail(400, "Your cart is empty.");
    if (!shippingAddress) throw fail(400, "Please choose a shipping address.");
    if (!paymentMethod) throw fail(400, "Please choose a payment method.");
    const coupon = couponApplied ? applyCoupon(userId, couponApplied) : null;
    const order = {
        _id: newId(),
        user: { _id: user._id, name: user.name, email: user.email, image: user.image },
        products: cart.products,
        shippingAddress,
        paymentMethod,
        total: coupon ? coupon.totalAfterDiscount : cart.cartTotal, // worked out here, never taken from the browser
        totalBeforeDiscount: cart.cartTotal,
        couponApplied: coupon ? coupon.coupon : "",
        isPaid: false,
        status: "Not Processed",
        createdAt: new Date().toISOString(),
    };
    store().orders.unshift(order);
    delete store().carts[userId];
    return clone(order);
};

// Customers may only open their own orders; admins may open any.
export const getOrderFor = (id, userId) => {
    const order = findOrder(id);
    if (!same(order.user._id, userId) && findUserById(userId)?.role !== "admin") throw fail(404, "Order not found.");
    return clone(order);
};

export const payOrder = (id, userId) => {
    getOrderFor(id, userId);
    return clone(Object.assign(findOrder(id), { isPaid: true, paidAt: new Date().toISOString() }));
};

export const ordersFor = (userId, filter) =>
    clone(
        store().orders.filter(
            (o) =>
                same(o.user._id, userId) &&
                (!filter || (filter === "paid" ? o.isPaid : filter === "unpaid" ? !o.isPaid : o.status === filter))
        )
    ).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

export const setOrderStatus = (id, status) =>
    clone(Object.assign(findOrder(id), { status }, status === "Completed" ? { deliveredAt: new Date().toISOString() } : {}));

/* ---------- admin ---------- */
const slug = (name) => name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const addNamed = (list, name, extra = {}) => {
    const clean = String(name || "").trim();
    if (!clean) throw fail(400, "Please enter a name.");
    if (list.some((c) => c.name.toLowerCase() === clean.toLowerCase())) throw fail(400, "That name already exists. Try a different name.");
    list.unshift({ _id: newId(), name: clean, slug: slug(clean), ...extra, updatedAt: new Date().toISOString() });
    return clone(list);
};

export const addCategory = (name) => addNamed(store().categories, name);

export const addSubCategory = (name, parent) => {
    if (!store().categories.some((c) => same(c._id, parent))) throw fail(400, "Please choose a parent category.");
    return addNamed(store().subCategories, name, { parent });
};

export const saveCoupon = (id, values) => {
    const { coupons } = store();
    const fields = { ...values, coupon: String(values.coupon).trim().toUpperCase(), discount: Number(values.discount) };
    if (coupons.some((c) => c.coupon === fields.coupon && !same(c._id, id))) throw fail(400, "Coupon code already exists.");
    const existing = coupons.find((c) => same(c._id, id));
    if (existing) Object.assign(existing, fields);
    else coupons.unshift({ _id: newId(), ...fields });
    return clone(coupons);
};

export const deleteCoupon = (id) => {
    const { coupons } = store();
    const index = coupons.findIndex((c) => same(c._id, id));
    if (index < 0) throw fail(404, "Coupon not found.");
    coupons.splice(index, 1);
    return clone(coupons);
};

export const addProduct = (body) => {
    const { products, categories, subCategories } = store();
    const sub = {
        sku: body.sku,
        color: body.color,
        images: body.images,
        sizes: (body.sizes || []).map((s) => ({ ...s, qty: Number(s.qty), price: Number(s.price) })),
        discount: Number(body.discount) || 0,
        sold: 0,
    };
    if (body.parent) {
        const parent = findProduct(body.parent);
        if (!parent) throw fail(400, "Parent Product not found!");
        parent.subProducts.push(sub);
        return;
    }
    const category = categories.find((c) => same(c._id, body.category));
    if (!category) throw fail(400, "Please choose a category.");
    const now = new Date().toISOString();
    products.unshift({
        _id: newId(),
        name: body.name,
        slug: slug(body.name),
        brand: body.brand,
        description: body.description,
        category,
        subCategories: subCategories.filter((s) => (body.subCategories || []).some((id) => same(id, s._id))),
        details: body.details || [],
        questions: body.questions || [],
        reviews: [],
        rating: 0,
        numberReviews: 0,
        shipping: Number(body.shippingFee) || 0,
        createdAt: now,
        updatedAt: now,
        subProducts: [sub],
    });
};
