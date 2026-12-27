import Layout from "@/components/profile/layout/Layout";
import Product from "@/models/Product";
import User from "@/models/User";
import db from "@/utils/db";
import { isDemo } from "@/utils/demo";
import * as demo from "@/utils/demoStore";
import { finalPrice } from "@/utils/price";
import axios from "axios";
import { getSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

const Wishlist = ({ user, tab, wishlist }: any) => {
    const [items, setItems] = useState<any[]>(wishlist);
    const [error, setError] = useState("");

    const remove = async (id: string) => {
        try {
            await axios.delete("/api/user/wishlist", { data: { id } });
            setItems((prev) => prev.filter((item) => item.id !== id));
            setError("");
        } catch (error: any) {
            setError(error.response?.data?.message || "Could not remove this product.");
        }
    };

    return (
        <Layout user={user} tab={tab} title="My Wishlist">
            <h2 className="text-4xl font-bold mb-6 text-center">My Wishlist</h2>
            {error && <p className="text-red-500 mb-3">{error}</p>}
            {items.length === 0 && (
                <p className="text-center text-slate-600">
                    Your wishlist is empty.{" "}
                    <Link href="/browse" className="text-blue-500 hover:underline">
                        Browse products
                    </Link>
                </p>
            )}
            <ul className="divide-y">
                {items.map((item) => (
                    <li key={item.id} className="flex items-center gap-4 py-3">
                        <Image src={item.image} alt={item.name} width={70} height={70} className="rounded border object-cover" />
                        <div className="flex-grow">
                            <Link href={item.href} className="font-semibold hover:underline">
                                {item.name}
                            </Link>
                            <p className="text-sm text-slate-600">${item.price.toFixed(2)}</p>
                        </div>
                        <Link href={item.href} className="button-orange px-4 py-2 text-sm text-gray-900">
                            View product
                        </Link>
                        <button onClick={() => remove(item.id)} className="text-sm text-red-600 hover:underline">
                            Remove
                        </button>
                    </li>
                ))}
            </ul>
        </Layout>
    );
};

export default Wishlist;

export async function getServerSideProps(context: any) {
    const session: any = await getSession(context);
    if (!session) {
        return { redirect: { destination: "/auth/signin?callbackUrl=/profile/whishlist", permanent: false } };
    }
    let entries: any[];
    if (isDemo()) {
        entries = demo.getWishlist(session.user.id);
    } else {
        await db.connectDb();
        const account: any = await User.findById(session.user.id)
            .select("whishlist")
            .populate({ path: "whishlist.product", model: Product, select: "name slug subProducts" })
            .lean();
        entries = account?.whishlist || [];
    }

    // Skip products that have since been deleted.
    const wishlist = entries
        .filter((entry) => entry.product?.subProducts?.length)
        .map((entry) => {
            const style = entry.product.subProducts[Number(entry.style)] ? Number(entry.style) : 0;
            const sub = entry.product.subProducts[style];
            return {
                id: String(entry._id),
                name: entry.product.name,
                href: `/product/${entry.product.slug}?style=${style}`,
                image: sub.images[0]?.url || "/assets/images/no-image.png",
                price: finalPrice(sub.sizes[0]?.price, sub.discount),
            };
        });
    return { props: { user: session.user, tab: context.query.tab || 2, wishlist } };
}
