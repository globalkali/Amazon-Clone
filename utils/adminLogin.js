// Emails and usernames are stored and looked up in lower case.
export const normalizeLogin = (value) => String(value || "").trim().toLowerCase();

// The admin account comes from ADMIN_USERNAME and ADMIN_PASSWORD, never from the code.
export const adminLogin = () => {
    const username = normalizeLogin(process.env.ADMIN_USERNAME);
    const password = process.env.ADMIN_PASSWORD || "";
    return username && password ? { username, password } : null;
};

export const isAdminPath = (path) => /^\/admin(\/|\?|$)/.test(path || "");

// Shown on the sign-in page only on the way to the admin panel, and only when SHOW_ADMIN_LOGIN=true.
export const visibleAdminLogin = (path) =>
    process.env.SHOW_ADMIN_LOGIN === "true" && isAdminPath(path) ? adminLogin() : null;
