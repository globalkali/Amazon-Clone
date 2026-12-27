// Price after a percentage discount, rounded to cents.
export const finalPrice = (price, discount) => {
    const base = Number(price) || 0;
    const percent = Number(discount) || 0;
    return percent > 0 ? Number((base - (base * percent) / 100).toFixed(2)) : base;
};

// The price a product is listed at: the cheapest size of its first style, after the discount.
export const listedPrice = (product) => {
    const style = product.subProducts?.[0];
    if (!style?.sizes?.length) return 0;
    return finalPrice(Math.min(...style.sizes.map((s) => Number(s.price))), style.discount);
};

// A coupon is usable from its start date to its end date, both days included.
export const isCouponActive = (coupon, now = new Date()) => {
    const today = now.toISOString().slice(0, 10);
    const start = String(coupon.startDate).slice(0, 10);
    const end = String(coupon.endDate).slice(0, 10);
    return start <= today && today <= end;
};
