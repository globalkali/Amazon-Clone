import { safePath } from "@/utils/safePath";

const base = "http://localhost:3100";

test("keeps paths on this site", () => {
    expect(safePath("/profile/orders?tab=1", base)).toBe("/profile/orders?tab=1");
    expect(safePath("http://localhost:3100/cart", base)).toBe("/cart");
});

test("rejects other sites, auth pages and empty values", () => {
    expect(safePath("https://evil.example/x", base)).toBe("/");
    expect(safePath("//evil.example/x", base)).toBe("/");
    expect(safePath("/auth/signin", base)).toBe("/");
    expect(safePath(undefined, base)).toBe("/");
});
