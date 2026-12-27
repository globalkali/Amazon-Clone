import { formatCurrency, formatDate } from "@/utils/format";

test("formats dollars with two decimals and thousands separator", () => {
    expect(formatCurrency(1017)).toBe("$1,017.00");
    expect(formatCurrency(0)).toBe("$0.00");
    expect(formatCurrency(undefined)).toBe("$0.00");
});

test("formats dates the same on server and browser (UTC, en-US)", () => {
    expect(formatDate("2026-12-20T23:30:00Z")).toBe("Dec 20, 2026");
    expect(formatDate("2026-01-05")).toBe("Jan 5, 2026");
});

test("returns a dash for missing or invalid dates", () => {
    expect(formatDate(undefined)).toBe("-");
    expect(formatDate("not a date")).toBe("-");
});
