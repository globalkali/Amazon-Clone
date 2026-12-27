const dayKey = (date) => new Date(date).toISOString().slice(0, 10);

// Paid-order totals for the 7 days ending on `now` (UTC), oldest first.
export const last7DaysSales = (orders, now = new Date()) => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date(now);
        d.setUTCDate(d.getUTCDate() - i);
        days.push({ date: dayKey(d), total: 0 });
    }
    for (const order of orders) {
        if (!order.isPaid) continue;
        const day = days.find((d) => d.date === dayKey(order.createdAt));
        if (day) day.total += order.total;
    }
    return days;
};

export const totalRevenue = (orders) =>
    orders.filter((o) => o.isPaid).reduce((sum, o) => sum + o.total, 0);
