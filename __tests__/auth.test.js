import { adminCheck } from "@/utils/validators/auth";

test("no token → 401", () => expect(adminCheck(null).status).toBe(401));
test("user token → 403", () => expect(adminCheck({ sub: "1", role: "user" }).status).toBe(403));
test("token without role → 403", () => expect(adminCheck({ sub: "1" }).status).toBe(403));
test("admin token → 200", () => expect(adminCheck({ sub: "1", role: "admin" }).status).toBe(200));
