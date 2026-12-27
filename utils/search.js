// Product search. Used by the search box suggestions and the results page, so both agree.
import { escapeRegex } from "./productView";

// Cuts common endings so "dresses" finds "dress" and "moisturizer" finds "moisturizing".
const stem = (word) => {
    let w = word;
    if (/(ss|x|ch|sh)es$/.test(w)) w = w.slice(0, -2);
    else if (/[^s]s$/.test(w) && w.length > 3) w = w.slice(0, -1);
    if (w.length >= 7) w = w.replace(/(ing|er)$/, "");
    return w;
};

const SKIP = new Set(["a", "an", "and", "for", "in", "of", "on", "or", "the", "to", "with"]);

export const searchWords = (text) => {
    const words = String(text || "").toLowerCase().replace(/[-'’®]/g, "").split(/[^\p{L}\p{N}.]+/u).filter(Boolean);
    const useful = words.filter((w) => !SKIP.has(w));
    return (useful.length ? useful : words).slice(0, 8).map(stem);
};

// Matches from the start of a word, so "men" does not find "women". Ignores hyphens and apostrophes: "tshirt" finds "T-Shirt".
const matcher = (word) => new RegExp(`(^|[^\\p{L}\\p{N}])${[...word].map(escapeRegex).join("[-'’]?")}`, "iu");

const names = (list) => (list || []).map((item) => item?.name || "").join(" , ");

// Points for where a word was found. The first three say what the product is; the rest only mention it.
const fields = [
    { points: 5, main: true, text: (p) => p.name },
    { points: 4, main: true, text: (p) => p.brand },
    { points: 4, main: true, text: (p) => `${p.category?.name || ""} , ${names(p.subCategories)}` },
    { points: 2, main: true, text: (p) => (p.details || []).map((d) => d.value).join(" , ") },
    { points: 2, main: true, text: (p) => names((p.subProducts || []).map((s) => s.color)) },
    { points: 1, main: false, text: (p) => [p.description, ...(p.features || [])].join(" , ") },
];

/**
 * Best matches first. `exact` is true when every word was found.
 * When no product has every word, products with some of the words are returned instead.
 */
export const searchProducts = (products, text) => {
    const words = searchWords(text).map(matcher);
    if (!words.length) return { exact: true, products: [] };
    const scored = products.map((product) => {
        const texts = fields.map((f) => ({ ...f, value: f.text(product) || "" }));
        let score = 0, all = true;
        for (const word of words) {
            const hits = texts.filter((f) => word.test(f.value));
            score += hits.reduce((sum, f) => sum + f.points, 0);
            if (!hits.some((f) => f.main)) all = false;
        }
        return { product, score, all };
    });
    const exact = scored.filter((s) => s.all);
    const found = exact.length ? exact : scored.filter((s) => s.score > 0);
    return {
        exact: exact.length > 0,
        products: found.sort((a, b) => b.score - a.score || (b.product.rating || 0) - (a.product.rating || 0)).map((s) => s.product),
    };
};
