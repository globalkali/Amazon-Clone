import ShippingPage from "@/components/checkoutPage/ShippingPage";
import Layout from "@/components/profile/layout/Layout";
import User from "@/models/User";
import db from "@/utils/db";
import { isDemo } from "@/utils/demo";
import * as demo from "@/utils/demoStore";
import { getSession } from "next-auth/react";
import { useState } from "react";

const Address = ({ user, tab, addressData }: any) => {
    const [addresses, setAddresses] = useState(user?.address.address)
    return (
        <>
            <Layout user={user.user} tab={tab} title={`${user.user.name}'s Address`}>
            <div className="text-center">
                    <h2 className="text-4xl font-bold mb-6">My Addresses</h2>
            </div>
                <ShippingPage user={{ ...user.user, address: addresses }} addresses={addresses} setAddresses={setAddresses} profile={true}/>
            </Layout>
        </>
    );
};

export default Address;

export async function getServerSideProps(context: any) {
    await db.connectDb();
    const { query } = context;
    const session: any = await getSession(context);
    const user = session?.user;
    const tab = query.tab || 0;

    if (!session) {
        return {
            redirect: {
                destination: "/auth/signin?callbackUrl=/profile/address",
                permanent: false,
            },
        };
    }
    const addressData = isDemo()
        ? { address: demo.findUserById(user.id)?.address || [] }
        : await User.findById(user?.id).select("address").lean();
    return {
        props: {
            user:{
                user: user,
                address: JSON.parse(JSON.stringify(addressData)),
            },
            tab,
        },
    };
}
