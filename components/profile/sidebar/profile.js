export const profile =[
    {
        heading: "My Account",
        links: [
            {
                name: "My Profile",
                link: "/profile",
            },
            {
                name: "Addresses",
                link: "/profile/address",
            },
            {
                name: "My Payment Options",
                link: "/profile/payment",
            },
            {
                name: "Account Security",
                link: "/profile/security",
            },
        ],
    },
    {
        heading: "My Orders",
        links: [
            {
                name: "All Orders",
                link: "/profile/orders",
                filter: "",
            },
            {
                name: "Paid Orders",
                link: "/profile/orders",
                filter: "paid",
            },
            {
                name: "Unpaid Orders",
                link: "/profile/orders",
                filter: "unpaid",
            },
            {
                name: "Processing Orders",
                link: "/profile/orders",
                filter: "Processing",
            },
            {
                name: "Unprocessed Orders",
                link: "/profile/orders",
                filter: "Not Processed",
            },
            {
                name: "Dispatched Orders",
                link: "/profile/orders",
                filter: "Dispatched",
            },
            {
                name: "Delivered Orders",
                link: "/profile/orders",
                filter: "Completed",
            },
            {
                name: "Cancelled Orders",
                link: "/profile/orders",
                filter: "Cancelled",
            },
        ],
    },
    {
        heading: "My Lists",
        links: [
            {
                name: "Wishlist",
                link: "/profile/whishlist",
            },
            {
                name: "Recently Viewed",
                link: "/profile/recent",
            },
        ],
    },
    {
        heading: "Sign Out",
        links: [],
    },
];

