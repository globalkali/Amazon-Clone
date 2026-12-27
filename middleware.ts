import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
    const { pathname, search, origin } = req.nextUrl;
    const token = await getToken({
        req,
        secret: process.env.JWT_SECRET,
        secureCookie: process.env.NODE_ENV === "production",
    });

    const signIn = `${origin}/auth/signin?callbackUrl=${encodeURIComponent(pathname + search)}`;
    if (!token) {
        return NextResponse.redirect(signIn);
    }
    // Customers get the sign-in page too, so they can switch to an admin account.
    if (pathname.startsWith("/admin") && token.role !== "admin") {
        return NextResponse.redirect(signIn);
    }
    return NextResponse.next();
}

export const config = {
    matcher: ["/checkout", "/order/:path*", "/profile/:path*", "/admin/:path*"],
};
