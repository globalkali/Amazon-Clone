import jwt from "jsonwebtoken";

export const createActivationToken = (payload) => {
    return jwt.sign(payload, process.env.ACTIVATION_TOKEN_SECRET || process.env.JWT_SECRET,{
        expiresIn: "2d"
    });
}

export const passwordResetToken = (payload) => {
    return jwt.sign(payload, process.env.EMAIL_TOKEN_SECRET || process.env.JWT_SECRET, {
        expiresIn: "6h"
    })
}

// Returns the user id from a reset link, or null when the link is invalid or expired.
export const readPasswordResetToken = (token) => {
    try {
        return jwt.verify(token, process.env.EMAIL_TOKEN_SECRET || process.env.JWT_SECRET).id || null;
    } catch {
        return null;
    }
}
