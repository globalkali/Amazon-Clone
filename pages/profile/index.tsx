import Layout from "@/components/profile/layout/Layout";
import axios from "axios";
import { getSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/router";
import { useState } from "react";

const shortcuts = [
    { name: "Your orders", text: "Track and view your orders", href: "/profile/orders?tab=1&q=all-orders__" },
    { name: "Addresses", text: "Add, choose or remove addresses", href: "/profile/address?tab=0&q=addresses" },
    { name: "Payment options", text: "Set your default payment method", href: "/profile/payment?tab=0&q=my-payment-options" },
    { name: "Password & security", text: "Change your password", href: "/profile/security?tab=0&q=account-security" },
    { name: "Wishlist", text: "Products you saved", href: "/profile/whishlist?tab=2&q=wishlist" },
    { name: "Recently viewed", text: "Products you looked at", href: "/profile/recent?tab=2&q=recently-viewed" },
];

const Profile = ({ user, tab }: any) => {
    const router = useRouter();
    const [name, setName] = useState(user.name);
    const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

    const saveName = async (e: any) => {
        e.preventDefault();
        try {
            const { data } = await axios.put("/api/user/profile", { name });
            setName(data.name);
            setNotice({ ok: true, text: data.message });
            document.dispatchEvent(new Event("visibilitychange")); // makes next-auth reload the session, so the header updates
            router.replace(router.asPath);
        } catch (error: any) {
            setNotice({ ok: false, text: error.response?.data?.message || "Could not update your name." });
        }
    };

    return (
        <Layout user={user} tab={tab} title={`${user.name}'s Profile`}>
            <h2 className="text-4xl font-bold mb-6 text-center">My Profile</h2>
            <form onSubmit={saveName} className="max-w-md space-y-4">
                <label className="block text-sm font-semibold">
                    Name
                    <input
                        className="mt-1 w-full border rounded p-2 font-normal"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                </label>
                <label className="block text-sm font-semibold">
                    Email
                    <input className="mt-1 w-full border rounded p-2 font-normal bg-slate-100 text-slate-600" value={user.email} readOnly />
                </label>
                <button
                    type="submit"
                    disabled={name.trim() === user.name}
                    className="button-orange px-6 py-2 text-sm text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Save changes
                </button>
                {notice && <p className={notice.ok ? "text-green-600" : "text-red-500"}>{notice.text}</p>}
            </form>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
                {shortcuts.map((item) => (
                    <Link key={item.href} href={item.href} className="border rounded-lg p-4 hover:bg-slate-50">
                        <p className="font-semibold">{item.name}</p>
                        <p className="text-sm text-slate-600">{item.text}</p>
                    </Link>
                ))}
            </div>
        </Layout>
    );
};

export default Profile;

export async function getServerSideProps(context: any) {
    const session = await getSession(context);
    if (!session) {
        return { redirect: { destination: "/auth/signin?callbackUrl=/profile", permanent: false } };
    }
    return { props: { user: session.user, tab: context.query.tab || 0 } };
}
