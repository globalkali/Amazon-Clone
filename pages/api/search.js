import nc from "next-connect";
import { listedPrice } from "../../utils/price";
import { allCategories, findProducts, popularProducts, productsBySlug } from "../../utils/productQueries";

const LIMIT = 6;
const handler = nc();

const suggestion = (p) => {
    const style = p.subProducts[0];
    return { slug: p.slug, name: p.name, image: style?.images[0]?.url || "", price: listedPrice(p) };
};

// ?q=shoe        suggestions while typing, or popular products when nothing matches
// ?slugs=a,b     the current details of these products (recently viewed)
// ?categories=1  the categories for the search box
handler.get(async (req, res) => {
    try {
        if (req.query.categories) return res.json({ categories: await allCategories() });
        if (req.query.slugs) return res.json({ products: await productsBySlug(String(req.query.slugs).split(",").slice(0, 20)) });
        const q = String(req.query.q || "").slice(0, 100);
        const { exact, products } = await findProducts(q, String(req.query.category || ""));
        const found = products.length > 0;
        return res.json({ exact, found, products: (found ? products : await popularProducts(4)).slice(0, LIMIT).map(suggestion) });
    } catch (error) {
        return res.status(error.status || 500).json({ message: "Search is not available right now." });
    }
});

export default handler;
