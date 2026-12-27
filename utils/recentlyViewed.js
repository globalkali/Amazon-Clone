// Recently viewed products, kept in this browser only.
const KEY = "recentlyViewed";
const LIMIT = 12;

export const addRecent = (list, item) => [item, ...list.filter((p) => p.slug !== item.slug)].slice(0, LIMIT);

export const readRecent = () => {
    try {
        return JSON.parse(localStorage.getItem(KEY)) || [];
    } catch {
        return [];
    }
};

export const rememberProduct = (item) => {
    try {
        localStorage.setItem(KEY, JSON.stringify(addRecent(readRecent(), item)));
    } catch {
        // Storage can be blocked or full; the product page must still work.
    }
};

export const clearRecent = () => localStorage.removeItem(KEY);
