import Payment from "@/components/order/Payment";
import Header from "@/components/Header/Header";
import OrderInfo from "@/components/order/OrderInfo";
import Product from "@/components/order/Product";
import Total from "@/components/order/Total";
import UserInfo from "@/components/order/UserInfo";
import Order from "../../models/Order";
import db from "@/utils/db";
import { getSession } from "next-auth/react";
import { isDemo } from "@/utils/demo";
import * as demo from "@/utils/demoStore";
import { useEffect, useState } from "react";
import DotLoaderSpinner from "@/components/loaders/dotLoader/DotLoaderSpinner";

const OrderPage = ({ order: orderData }: any) => {
    const [order ,setOrder] = useState(orderData);
    const [loading, setLoading] = useState(false);
    return (
        <>
        {
            loading && (
                <DotLoaderSpinner loading={loading} />
            )
        }
            <Header title="Full Amazon Clone React" />
            <main className="max-w-screen-2xl mx-auto bg-gray-100 grid grid-cols-1 md:grid-cols-3 px-2 md:px-10 pt-5 pb-8 gap-4 md:gap-8">
                <section className="min-w-0 md:col-span-2 bg-white p-2 md:p-5 rounded-xl border">
                    <OrderInfo order={order} />

                    {order.products.map((product: any,i: any) => (
                        <Product key={i} product={product} />
                    ))}

                    <Total order={order} />
                </section>
                <section className="min-w-0 h-fit bg-white p-2 md:p-5 rounded-xl border">
                    <UserInfo order={orderData} />
                    {order.isPaid == false && (<Payment order={order} setOrder={setOrder} setLoading={setLoading} profile={false} />)}
                </section>
            </main>
        </>
    );
};

export default OrderPage;

export async function getServerSideProps(context: any) {
    const { query } = context;
    const id = query.id;
    const session: any = await getSession(context);
    if (!session) {
        return { redirect: { destination: `/auth/signin?callbackUrl=/order/${id}`, permanent: false } };
    }

    let order: any = null;
    try {
        if (isDemo()) {
            order = demo.getOrderFor(id, session.user.id);
        } else {
            await db.connectDb();
            order = await Order.findById(id).populate("user", "name email image").lean();
        }
    } catch {
        order = null; // unknown or malformed id
    }
    // Customers can only open their own orders; admins can open any.
    const mine = order && String(order.user?._id) === String(session.user.id);
    if (!order || (!mine && session.user.role !== "admin")) {
        return { notFound: true };
    }

    return {
        props: {
            order: JSON.parse(JSON.stringify(order)),
        },
    };
}
