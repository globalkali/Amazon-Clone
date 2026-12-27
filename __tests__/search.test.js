import { searchProducts } from "@/utils/search";
import { demoProducts } from "@/utils/demo";

const find = (text) => searchProducts(demoProducts, text);
const names = (text) => find(text).products.map((p) => p.name);

test("finds products by name, brand, category and type", () => {
    expect(names("nike")).toHaveLength(2);
    expect(names("shoes").length).toBeGreaterThanOrEqual(4);
    expect(names("backpack")).toHaveLength(2);
    expect(names("dresses").slice(0, 2).every((n) => /dress/i.test(n))).toBe(true);
    expect(names("jacket").slice(0, 2).every((n) => /Jacket/.test(n))).toBe(true);
});

test("copes with other spellings of the same word", () => {
    expect(names("tshirt").length).toBeGreaterThan(0);
    expect(names("levis")[0]).toMatch(/Levi's/);
    expect(names("moisturizer")[0]).toMatch(/Moisturizing/);
    expect(names("NIKE   Backpack")).toEqual(["Nike Kids' Classics Elemental Backpack (20L)"]);
});

test("men does not find women", () => {
    expect(names("men").length).toBeGreaterThan(0);
    expect(names("men").every((n) => !/Women/.test(n))).toBe(true);
});

test("falls back to related products, then to nothing", () => {
    const related = find("nike lipstick");
    expect(related.exact).toBe(false);
    expect(related.products.length).toBeGreaterThan(1);
    expect(find("zzzz")).toEqual({ exact: false, products: [] });
});

test("odd input is safe", () => {
    for (const text of ["", "   ", "(20L)", "a([", "\\", "🙂", null, "the"]) expect(() => find(text)).not.toThrow();
    expect(names("(20L)")).toHaveLength(1);
});
