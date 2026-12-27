// Returns a list of error messages; an empty list means the coupon is valid.
export const validateCoupon = ({ coupon, discount, startDate, endDate }) => {
    const errors = [];
    const code = typeof coupon === "string" ? coupon.trim() : "";

    if (code.length < 4 || code.length > 10) {
        errors.push("Coupon code must be between 4 and 10 characters.");
    }
    if (!Number.isInteger(discount) || discount < 1 || discount > 99) {
        errors.push("Discount must be a whole number between 1 and 99.");
    }

    const start = Date.parse(startDate);
    const end = Date.parse(endDate);
    if (Number.isNaN(start) || Number.isNaN(end)) {
        errors.push("Start date and end date must be valid dates.");
    } else if (end <= start) {
        errors.push("End date must be after the start date.");
    }
    return errors;
};
