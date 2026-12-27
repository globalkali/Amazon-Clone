// Only follow sign-in redirects that stay on this site (and never loop back to an auth page).
export const safePath = (url, base = "http://localhost") => {
    try {
        const site = new URL(base);
        const target = new URL(url || "/", site);
        if (target.origin !== site.origin || target.pathname.startsWith("/auth")) return "/";
        return target.pathname + target.search;
    } catch {
        return "/";
    }
};
