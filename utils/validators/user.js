export const USER_ROLES = ["user", "admin"];

// Returns an error message, or null when the role change is allowed.
export const validateRoleChange = ({ actorId, targetId, role }) => {
    if (!USER_ROLES.includes(role)) {
        return "Role must be either user or admin.";
    }
    if (String(actorId) === String(targetId)) {
        return "You cannot change your own role.";
    }
    return null;
};
