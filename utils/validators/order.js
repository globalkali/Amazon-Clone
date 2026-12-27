// Must match the enum in models/Order.js
export const ORDER_STATUSES = [
    "Not Processed",
    "Processing",
    "Dispatched",
    "Cancelled",
    "Completed",
];

export const isValidOrderStatus = (status) => ORDER_STATUSES.includes(status);
