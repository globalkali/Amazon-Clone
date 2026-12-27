import { finalPrice, isCouponActive, listedPrice } from "@/utils/price";

test("applies a percentage discount", () => {
    expect(finalPrice(100, 20)).toBe(80);
    expect(finalPrice(39, 10)).toBe(35.1);
    expect(finalPrice(59, 0)).toBe(59);
    expect(finalPrice("25", "20")).toBe(20);
});

test("coupon is active on its first and last day only within range", () => {
    const now = new Date("2026-12-20T10:00:00Z");
    expect(isCouponActive({ startDate: "2026-12-20", endDate: "2026-12-20" }, now)).toBe(true);
    expect(isCouponActive({ startDate: "2026-12-01", endDate: "2026-12-19" }, now)).toBe(false);
    expect(isCouponActive({ startDate: "2026-12-21", endDate: "2027-01-01" }, now)).toBe(false);
});

test("a product is listed at its cheapest size", () => {
    const sizes = [{ price: 20 }, { price: 10 }, { price: 30 }];
    expect(listedPrice({ subProducts: [{ sizes, discount: 10 }, { sizes: [{ price: 1 }] }] })).toBe(9);
    expect(listedPrice({ subProducts: [] })).toBe(0);
});
