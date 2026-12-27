import { validateCoupon } from "@/utils/validators/coupon";
import { isValidOrderStatus } from "@/utils/validators/order";
import { validateRoleChange } from "@/utils/validators/user";

const ok = { coupon: "SAVE10", discount: 10, startDate: "2026-12-01", endDate: "2026-12-31" };

test("valid coupon has no errors", () => expect(validateCoupon(ok)).toEqual([]));
test("rejects end date equal to start", () =>
    expect(validateCoupon({ ...ok, endDate: "2026-12-01" }).length).toBe(1));
test("rejects end date before start", () =>
    expect(validateCoupon({ ...ok, endDate: "2026-11-01" }).length).toBe(1));
test("rejects discount 0 and 100", () => {
    expect(validateCoupon({ ...ok, discount: 0 }).length).toBe(1);
    expect(validateCoupon({ ...ok, discount: 100 }).length).toBe(1);
});
test("rejects non-integer discount", () =>
    expect(validateCoupon({ ...ok, discount: 10.5 }).length).toBe(1));
test("rejects code shorter than 4 or longer than 10", () => {
    expect(validateCoupon({ ...ok, coupon: "AB" }).length).toBe(1);
    expect(validateCoupon({ ...ok, coupon: "ABCDEFGHIJK" }).length).toBe(1);
});
test("rejects unparseable dates", () =>
    expect(validateCoupon({ ...ok, startDate: "nope" }).length).toBeGreaterThan(0));

test("order status enum", () => {
    expect(isValidOrderStatus("Dispatched")).toBe(true);
    expect(isValidOrderStatus("Shipped")).toBe(false);
    expect(isValidOrderStatus(undefined)).toBe(false);
});

test("admin cannot change own role", () =>
    expect(validateRoleChange({ actorId: "a", targetId: "a", role: "user" })).not.toBeNull());
test("unknown role rejected", () =>
    expect(validateRoleChange({ actorId: "a", targetId: "b", role: "owner" })).not.toBeNull());
test("valid role change", () =>
    expect(validateRoleChange({ actorId: "a", targetId: "b", role: "admin" })).toBeNull());
