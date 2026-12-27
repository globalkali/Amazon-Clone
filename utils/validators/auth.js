// Pure check used by both the admin API middleware and tests.
export const adminCheck = (token) => {
    if (!token) {
        return { status: 401, message: "Not signed in." };
    }
    if (token.role !== "admin") {
        return { status: 403, message: "Admin access required." };
    }
    return { status: 200 };
};
