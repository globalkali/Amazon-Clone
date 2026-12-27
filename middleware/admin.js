import { getToken } from "next-auth/jwt";
import { adminCheck } from "../utils/validators/auth";

// next-connect middleware: only lets signed-in admins through.
const requireAdmin = async (req, res, next) => {
    const token = await getToken({
        req,
        secret: process.env.JWT_SECRET,
        secureCookie: process.env.NODE_ENV === "production",
    });
    const result = adminCheck(token);
    if (result.status !== 200) {
        return res.status(result.status).json({ message: result.message });
    }
    req.user = token.sub;
    next();
};

export default requireAdmin;
