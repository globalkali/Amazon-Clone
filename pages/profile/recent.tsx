import Layout from "@/components/profile/layout/Layout";
import { clearRecent, readRecent } from "@/utils/recentlyViewed";
import { getSession } from "next-auth/react";
import ProductCard from "@/components/Home/productCard/ProductCard";
import axios from "axios";
import { useEffect, useState } from "react";

const Recent = ({ user, tab }: any) => {
    const [items, setItems] = useState<any[]>([]);

    // The browser only remembers which products were viewed. Names, photos and prices come from the database.
    useEffect(() => {
        const slugs = readRecent().map((item: any) => item.slug);
        if (!slugs.length) return;
        axios.get("/api/search", { params: { slugs: slugs.join(",") } }).then(({ data }) => setItems(data.products)).catch(() => {});
    }, []);

    return (
        <Layout user={user} tab={tab} title="Recently Viewed">
            <h2 className="text-4xl font-bold mb-6 text-center">Recently Viewed</h2>
            {items.length === 0 ? (
                <p className="text-center text-slate-600">You have not viewed any products yet.</p>
            ) : (
                <button
                    className="text-sm text-red-600 hover:underline mb-4"
                    onClick={() => {
                        clearRecent();
                        setItems([]);
                    }}
                >
                    Clear history
                </button>
            )}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {items.map((item) => <ProductCard key={item._id} product={item} />)}
            </div>
        </Layout>
    );
};

export default Recent;

export async function getServerSideProps(context: any) {
    const session = await getSession(context);
    if (!session) {
        return { redirect: { destination: "/auth/signin?callbackUrl=/profile/recent", permanent: false } };
    }
    return { props: { user: session.user, tab: context.query.tab || 2 } };
}
