import { escapeRegex, imageAt, priceParts, ratingOf, sortReviews, starShares, toggleChoice } from "@/utils/productView";
import products from "@/utils/sampleProducts.json";
import { finalPrice, listedPrice } from "@/utils/price";

test("only Amazon photos are resized", () => {
    expect(imageAt("https://m.media-amazon.com/images/I/a._SL1000_.jpg", 300)).toBe("https://m.media-amazon.com/images/I/a._SL300_.jpg");
    expect(imageAt("https://res.cloudinary.com/x._SL1000_.jpg", 300)).toBe("https://res.cloudinary.com/x._SL1000_.jpg");
    expect(imageAt(undefined, 300)).toBe("/assets/images/no-image.png");
});

test("prices split into dollars and cents", () => {
    expect(priceParts(1234.5)).toEqual({ whole: "1,234", cents: "50" });
    expect(priceParts(undefined)).toEqual({ whole: "0", cents: "00" });
});

test("this site's reviews replace the Amazon rating", () => {
    const source = { rating: 4.7, ratingCount: 900 };
    expect(ratingOf({ numberReviews: 0, rating: 0, source })).toEqual({ value: 4.7, count: 900, onAmazon: true });
    expect(ratingOf({ numberReviews: 2, rating: 3, source })).toEqual({ value: 3, count: 2, onAmazon: false });
    expect(ratingOf({ numberReviews: 0, rating: 4 })).toBeNull();
});

test("review shares and order", () => {
    const reviews = [{ rating: 5, createdAt: "2026-01-01" }, { rating: 4.5, createdAt: "2026-01-03" }, { rating: 0.5, createdAt: "2026-01-02" }, { rating: 5, createdAt: "2026-01-04" }];
    expect(starShares(reviews).map((s) => s.percent)).toEqual([50, 25, 0, 0, 25]);
    expect(starShares([]).every((s) => s.percent === 0)).toBe(true);
    expect(sortReviews(reviews, "newest")[0].createdAt).toBe("2026-01-04");
    expect(sortReviews(reviews, "lowest")[0].rating).toBe(0.5);
});

test("filter choices are added and removed as whole words", () => {
    expect(toggleChoice("", "Nike")).toEqual({ active: false, result: "Nike" });
    expect(toggleChoice("X-Large", "Large")).toEqual({ active: false, result: "X-Large_Large" });
    expect(toggleChoice("Nike_adidas", "Nike")).toEqual({ active: true, result: "adidas" });
    expect(toggleChoice("0.15 Ounce (Pack of 5)", "0.15 Ounce (Pack of 5)")).toEqual({ active: true, result: {} });
    expect(new RegExp(escapeRegex("C++ (a|b)")).test("C++ (a|b)")).toBe(true);
});

test("every sample product can be bought", () => {
    expect(products).toHaveLength(16);
    expect(new Set(products.map((p) => p.slug)).size).toBe(16);
    for (const c of ["c1", "c2", "c3", "c4"]) expect(products.filter((p) => p.category === c)).toHaveLength(4);
    for (const p of products) {
        for (const style of p.subProducts) {
            expect(style.images.length).toBeGreaterThan(0);
            expect(style.color.color).toMatch(/^#[0-9a-f]{6}$/);
            expect(style.sizes.length).toBeGreaterThan(0);
            for (const s of style.sizes) expect(s.qty > 0 && finalPrice(s.price, style.discount) > 0).toBe(true);
        }
    }
});

test("demo browsing filters and sorts by the price after discount", () => {
    const { browseProducts } = require("@/utils/demoStore");
    const pays = listedPrice;
    const cheap = browseProducts({ price: "0_15", sort: "priceLowToHight" }, 20).products.map(pays);
    expect(cheap).toEqual([...cheap].sort((a, b) => a - b));
    expect(cheap).toHaveLength(products.filter((p) => pays(p) <= 15).length);
});
