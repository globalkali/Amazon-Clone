import { last7DaysSales, totalRevenue } from "@/utils/stats";

const now = new Date("2026-12-20T12:00:00Z");

test("empty store gives 7 zero days", () => {
    const r = last7DaysSales([], now);
    expect(r).toHaveLength(7);
    expect(r[0].date).toBe("2026-12-14");
    expect(r[6].date).toBe("2026-12-20");
    expect(r.every((d) => d.total === 0)).toBe(true);
    expect(totalRevenue([])).toBe(0);
});

test("sums paid orders per day, ignores unpaid and old", () => {
    const orders = [
        { total: 10, isPaid: true, createdAt: "2026-12-20T01:00:00Z" },
        { total: 5, isPaid: true, createdAt: "2026-12-20T05:00:00Z" },
        { total: 99, isPaid: false, createdAt: "2026-12-20T05:00:00Z" },
        { total: 50, isPaid: true, createdAt: "2026-12-01T05:00:00Z" },
    ];
    expect(last7DaysSales(orders, now)[6].total).toBe(15);
    expect(totalRevenue(orders)).toBe(65);
});
