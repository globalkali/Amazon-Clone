import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { closeMenu, selectMenu } from "@/redux/slices/MenuSlice";
import { ChevronRightIcon } from "@heroicons/react/24/outline";
import { UserCircleIcon, XMarkIcon } from "@heroicons/react/24/solid";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";

const sections = [
    {
        heading: "Shop",
        links: [
            { name: "All Products", href: "/browse" },
            { name: "New Arrivals", href: "/browse?sort=newest" },
            { name: "Best Sellers", href: "/browse?sort=topSelling" },
            { name: "Top Rated", href: "/browse?sort=topReviewed" },
            { name: "Lowest Prices", href: "/browse?sort=priceLowToHight" },
        ],
    },
    {
        heading: "Your Account",
        links: [
            { name: "Your Profile", href: "/profile?tab=0&q=my-profile" },
            { name: "Your Orders", href: "/profile/orders?tab=1&q=all-orders__" },
            { name: "Addresses", href: "/profile/address?tab=0&q=addresses" },
            { name: "Wishlist", href: "/profile/whishlist?tab=2&q=wishlist" },
            { name: "Cart", href: "/cart" },
        ],
    },
];

const MenuSideBar = () => {
    const dispatch = useAppDispatch();
    const menu = useAppSelector(selectMenu);
    const { data: session } = useSession();
    const close = () => dispatch(closeMenu());
    const isAdmin = (session?.user as any)?.role === "admin";

    return (
        <>
            <div
                className={`flex flex-col fixed bg-white shadow-xl w-72 md:w-96 h-screen top-0 z-50 ${
                    menu ? "block" : "hidden"
                }`}
            >
                <div className="relative">
                    <button aria-label="Close menu" className="absolute top-3 -right-12 hover:scale-110 transition" onClick={close}>
                        <XMarkIcon className="h-9 text-white drop-shadow-md" />
                    </button>

                    <Link
                        href={session ? "/profile" : "/auth/signin"}
                        onClick={close}
                        className="flex items-center bg-amazon-blue_light text-white px-8 py-3"
                    >
                        <UserCircleIcon className="h-9" />
                        <b className="text-xl font-bold ml-3">Hello, {session ? session.user?.name : "sign in"}</b>
                    </Link>

                    <div className="menu-sidebar flex flex-col py-2 overflow-y-auto max-h-[calc(100vh-4rem)]">
                        {sections.map((section) => (
                            <div key={section.heading}>
                                <h3>{section.heading}</h3>
                                <ul className="border-b pb-2">
                                    {section.links.map((link) => (
                                        <li key={link.href}>
                                            <Link href={link.href} onClick={close}>
                                                {link.name}
                                                <ChevronRightIcon />
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                        <ul className="pt-2">
                            {isAdmin && (
                                <li><Link href="/admin/dashboard" onClick={close}>Admin panel</Link></li>
                            )}
                            {session ? (
                                <li><button type="button" onClick={() => signOut({ callbackUrl: "/" })}>Sign out</button></li>
                            ) : (
                                <li><Link href="/auth/signin" onClick={close}>Sign in</Link></li>
                            )}
                        </ul>
                    </div>
                </div>
            </div>

            {menu && <div onClick={close} className="fixed bg-zinc-900/[0.85] w-full h-screen z-40 top-0 right-0"></div>}
        </>
    );
};

export default MenuSideBar;
