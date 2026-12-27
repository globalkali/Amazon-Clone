import { useState } from "react";

import {
    ChevronDownIcon,
    ShoppingCartIcon,
    UserIcon,
} from "@heroicons/react/24/outline";
import { ChevronRightIcon } from "@heroicons/react/24/solid";
import { useRouter } from "next/router";
import { useSession, signIn, signOut } from "next-auth/react";
import Link from "next/link";
import { useAppSelector } from "@/redux/hooks";

const accountLinks = [
    { name: "Your profile", href: "/profile?tab=0&q=my-profile" },
    { name: "Your orders", href: "/profile/orders?tab=1&q=all-orders__" },
    { name: "Addresses", href: "/profile/address?tab=0&q=addresses" },
    { name: "Payment options", href: "/profile/payment?tab=0&q=my-payment-options" },
    { name: "Password & security", href: "/profile/security?tab=0&q=account-security" },
];

const AccountButtons = () => {
    const cart = useAppSelector((state: any) => state.cart.cartItems);
    const router = useRouter();
    const { data: session } = useSession();

    return (
        <div className="flex items-center max-md:ml-auto md:space-x-6 space-x-2">
            {/* account Icon in Mobile */}
            <div className=" md:hidden">
                <Link className="flex items-center" href={session ? "/profile" : "/auth/signin"}>
                    <p className="text-sm">{session ? session.user?.name?.split(" ")[0] : "Sign in"}</p>
                    <ChevronRightIcon className="h-3 " />
                    <UserIcon className="h-6" />
                </Link>
            </div>

            <div className="hidden md:inline link relative show-account p-1">
                <Link href="/profile">
                <p className="text-xs text-slate-300">
                    Hello, {session ? session.user?.name : "sign in"}
                </p>
                <p className="flex font-bold text-sm">
                    Account & Lists
                    <ChevronDownIcon className="h-4 self-end ml-1" />
                </p>
                </Link>

                {/* popOver Account */}
                <div className="z-20 show-account-popup absolute w-96 -right-14 h-auto bg-white rounded-sm border shadow-md mt-1">
                    <div className="absolute h-3 w-3 bg-white rotate-45 -mt-1 right-[3.85rem] "></div>
                    {session ? (
                        <div className="flex items-center justify-between p-3 border-b pb-2">
                            <p className="text-xl text-amazon-blue_light">
                                Hi,{" "}
                                <Link href="/profile">
                                    <b>{session.user?.name}</b>
                                </Link>
                            </p>
                            <div className="flex space-x-2">
                                <Link href="/profile">
                                <div className="button-orange px-6 py-[0.3rem] text-sm text-gray-900">
                                    Profile
                                </div>
                                </Link>
                                <button
                                    onClick={() => signOut({ callbackUrl: "/" })}
                                    className="button-orange px-2 py-[0.3rem] text-sm text-gray-900"
                                >
                                    Sign Out
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center p-3 m-3 border-b pb-2">
                            <button
                                onClick={() => signIn()}
                                className="button-orange px-16 py-[0.3rem] text-sm text-gray-900"
                            >
                                Sign in
                            </button>
                            <p className="text-xs text-gray-900 mt-2">
                                New customer?{" "}
                                <Link
                                    href="/auth/register"
                                    className="text-[#05a] hover:text-amazon-orange hover:underline"
                                >
                                    start here
                                </Link>
                            </p>
                        </div>
                    )}

                    <div className="flex m-3">
                        <div className="flex flex-col w-1/2">
                            <h4 className="font-bold text-base text-black mb-2">
                                Your List
                            </h4>
                            <ul className="text-gray-900 text-xs">
                                <li><Link className="hover:text-amazon-orange hover:underline" href="/profile/whishlist?tab=2&q=wishlist">Wishlist</Link></li>
                                <li><Link className="hover:text-amazon-orange hover:underline" href="/profile/recent?tab=2&q=recently-viewed">Recently viewed</Link></li>
                            </ul>
                        </div>

                        <div className="flex flex-col w-1/2 border-l pl-4">
                            <h4 className="font-bold text-base text-black mb-2">
                                Your Account
                            </h4>
                            <ul className="text-gray-900 text-xs">
                                {accountLinks.map((link) => (
                                    <li key={link.href}>
                                        <Link className="hover:text-amazon-orange hover:underline" href={link.href}>{link.name}</Link>
                                    </li>
                                ))}
                                {(session?.user as any)?.role === "admin" && (
                                    <li><Link className="hover:text-amazon-orange hover:underline" href="/admin/dashboard">Admin panel</Link></li>
                                )}
                            </ul>
                        </div>
                    </div>
                </div>
            </div>

            <Link href="/profile/orders?tab=1&q=all-orders__" className="link hidden md:inline">
                <p className="text-xs text-slate-300">Returns</p>
                <p className="font-bold text-sm">& Orders</p>
            </Link>

            <div
                onClick={() => router.push("/cart")}
                className="relative link flex items-center"
            >
                <span className="flex items-center justify-center absolute top-0 right-[0.44rem] md:right-8 bg-amazon-orange text-amazon-blue_dark font-semibold h-5 w-5 rounded-full">
                    {cart.length}
                </span>
                <ShoppingCartIcon className="h-10" />
                <p className="hidden md:inline font-bold mt-2 text-sm">Cart</p>
            </div>
        </div>
    );
};

export default AccountButtons;
