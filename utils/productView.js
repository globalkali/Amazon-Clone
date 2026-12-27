// Small helpers for showing products. Kept apart from the pages so they can be tested.

// Amazon's image server resizes on request, so ask only for the size being shown.
export const imageAt = (url, size) =>
    /^https:\/\/m\.media-amazon\.com\//.test(url || "") ? url.replace(/\._SL\d+_\./, `._SL${size}_.`) : url || "/assets/images/no-image.png";

export const priceParts = (value) => {
    const [whole, cents] = (Number(value) || 0).toFixed(2).split(".");
    return { whole: Number(whole).toLocaleString("en-US"), cents };
};

// Reviews written on this site win. Until there are some, show the rating the product has on Amazon, labelled as such.
export const ratingOf = (product) => {
    if (product.numberReviews > 0) return { value: product.rating, count: product.numberReviews, onAmazon: false };
    if (product.source?.ratingCount > 0) return { value: product.source.rating, count: product.source.ratingCount, onAmazon: true };
    return null;
};

// Share of reviews for 5, 4, 3, 2 and 1 stars. Half stars count toward the lower number.
export const starShares = (reviews) =>
    [5, 4, 3, 2, 1].map((star) => ({
        star,
        percent: reviews.length ? Math.round((reviews.filter((r) => Math.max(1, Math.floor(r.rating)) === star).length * 100) / reviews.length) : 0,
    }));

export const sortReviews = (reviews, order) =>
    [...reviews].sort((a, b) =>
        order === "highest" ? b.rating - a.rating : order === "lowest" ? a.rating - b.rating : String(b.createdAt || "").localeCompare(String(a.createdAt || ""))
    );

// Filters keep several choices in one value, such as "Nike_adidas". Adds the choice, or removes it when it is already there.
export const toggleChoice = (current, value) => {
    const chosen = String(current || "").split("_").filter(Boolean);
    const active = chosen.includes(String(value));
    const next = active ? chosen.filter((c) => c !== String(value)) : [...chosen, String(value)];
    return { active, result: next.length ? next.join("_") : {} };
};

export const escapeRegex = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
