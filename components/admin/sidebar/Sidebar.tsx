import {
    PlusCircleIcon,
    RectangleGroupIcon,
    ShoppingBagIcon,
    Square3Stack3DIcon,
    Squares2X2Icon,
    TicketIcon,
    UsersIcon,
} from "@heroicons/react/24/outline";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/router";

const sections = [
    { heading: "Overview", links: [{ href: "/admin/dashboard", label: "Dashboard", Icon: Square3Stack3DIcon }] },
    {
        heading: "Catalog",
        links: [
            { href: "/admin/dashboard/categories", label: "Categories", Icon: Squares2X2Icon },
            { href: "/admin/dashboard/product", label: "Products", Icon: RectangleGroupIcon },
            { href: "/admin/dashboard/product/create", label: "Add product", Icon: PlusCircleIcon },
        ],
    },
    {
        heading: "Sales",
        links: [
            { href: "/admin/dashboard/orders", label: "Orders", Icon: ShoppingBagIcon },
            { href: "/admin/dashboard/coupons", label: "Coupons", Icon: TicketIcon },
        ],
    },
    { heading: "Customers", links: [{ href: "/admin/dashboard/users", label: "Users", Icon: UsersIcon }] },
];

const Sidebar = () => {
    const { pathname } = useRouter();
    const { data: session } = useSession();
    const name = session?.user?.name || "Administrator";
    const initials = name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    return (
        <aside className="w-16 md:w-60 shrink-0 bg-amazon-blue_light text-gray-300 flex flex-col">
            <nav className="flex-1 py-4 space-y-5">
                {sections.map((section) => (
                    <div key={section.heading}>
                        <p className="hidden md:block px-5 mb-1 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                            {section.heading}
                        </p>
                        <ul>
                            {section.links.map(({ href, label, Icon }) => {
                                const active = pathname === href;
                                return (
                                    <li key={href}>
                                        <Link
                                            href={href}
                                            title={label}
                                            className={`flex items-center gap-3 px-5 py-2 text-sm border-l-4 transition-colors ${
                                                active
                                                    ? "border-amazon-orange bg-amazon-blue_dark text-white font-medium"
                                                    : "border-transparent hover:bg-amazon-blue_dark hover:text-white"
                                            }`}
                                        >
                                            <Icon className="w-5 h-5 shrink-0" />
                                            <span className="hidden md:inline">{label}</span>
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
            </nav>
            <div className="border-t border-gray-600 px-3 md:px-5 py-4 flex items-center gap-3">
                <span className="w-8 h-8 shrink-0 rounded-full bg-amazon-orange text-amazon-blue_dark text-xs font-bold flex items-center justify-center">
                    {initials}
                </span>
                <div className="hidden md:block min-w-0">
                    <p className="text-sm text-white truncate">{name}</p>
                    <p className="text-xs text-gray-400">Admin</p>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
