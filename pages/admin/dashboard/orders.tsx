import Layout from "@/components/admin/layout/Layout";
import PageHeader from "@/components/admin/ui/PageHeader";
import Card from "@/components/admin/ui/Card";
import DataTable, { td, tdRight } from "@/components/admin/ui/DataTable";
import Badge, { orderStatusTone } from "@/components/admin/ui/Badge";
import Notice from "@/components/admin/ui/Notice";
import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/router";
import { useState } from "react";
import db from "../../../utils/db";
import Order from "../../../models/Order";
import { ORDER_STATUSES } from "../../../utils/validators/order";
import { formatCurrency, formatDate } from "../../../utils/format";
import { isDemo } from "../../../utils/demo";
import { store } from "../../../utils/demoStore";

const select = "border border-gray-300 rounded-md bg-white px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-amazon-orange";

const Orders = ({ orders }: any) => {
    const router = useRouter();
    const [rows, setRows] = useState<any[]>(orders);
    const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

    const setFilter = (key: string, value: string) => {
        const query: any = { ...router.query };
        if (value) query[key] = value;
        else delete query[key];
        router.push({ pathname: router.pathname, query });
    };

    const changeStatus = async (id: string, status: string) => {
        try {
            const { data } = await axios.put(`/api/admin/order/${id}`, { status });
            setRows((prev) => prev.map((o) => (o._id === id ? { ...o, status: data.order.status } : o)));
            setNotice({ ok: true, text: data.message });
        } catch (error: any) {
            setNotice({ ok: false, text: error?.response?.data?.message || "Could not update the order." });
        }
    };

    return (
        <Layout>
            <PageHeader
                title="Orders"
                description="Track payments and move orders through fulfilment."
                actions={
                    <>
                        <select className={select} value={(router.query.paid as string) || ""} onChange={(e) => setFilter("paid", e.target.value)}>
                            <option value="">All payments</option>
                            <option value="paid">Paid</option>
                            <option value="unpaid">Unpaid</option>
                        </select>
                        <select className={select} value={(router.query.status as string) || ""} onChange={(e) => setFilter("status", e.target.value)}>
                            <option value="">All statuses</option>
                            {ORDER_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                    {s}
                                </option>
                            ))}
                        </select>
                    </>
                }
            />
            {notice && <Notice ok={notice.ok}>{notice.text}</Notice>}
            <Card padded={false}>
                <DataTable head={["Order", "Customer", "Date", "Payment", "Status", "Total", "Update status"]} rightAlign={[5]} isEmpty={rows.length === 0} empty="No orders match these filters.">
                    {rows.map((o) => (
                        <tr key={o._id} className="hover:bg-gray-50">
                            <td className={td}>
                                <Link href={`/order/${o._id}`} className="font-mono text-xs text-blue-700 hover:underline">
                                    #{String(o._id).slice(-6).toUpperCase()}
                                </Link>
                            </td>
                            <td className={td}>
                                <p>{o.user?.name || "Deleted user"}</p>
                                <p className="text-xs text-gray-500">{o.user?.email}</p>
                            </td>
                            <td className={td}>{formatDate(o.createdAt)}</td>
                            <td className={td}>
                                <Badge tone={o.isPaid ? "green" : "red"}>{o.isPaid ? "Paid" : "Unpaid"}</Badge>
                            </td>
                            <td className={td}>
                                <Badge tone={orderStatusTone(o.status)}>{o.status}</Badge>
                            </td>
                            <td className={tdRight}>{formatCurrency(o.total)}</td>
                            <td className={td}>
                                <select className={select} value={o.status} onChange={(e) => changeStatus(o._id, e.target.value)} aria-label="Update status">
                                    {ORDER_STATUSES.map((s) => (
                                        <option key={s} value={s}>
                                            {s}
                                        </option>
                                    ))}
                                </select>
                            </td>
                        </tr>
                    ))}
                </DataTable>
            </Card>
        </Layout>
    );
};

export default Orders;

export async function getServerSideProps({ query }: any) {
    if (isDemo()) {
        const shown = store().orders.filter(
            (o: any) =>
                (query.paid !== "paid" || o.isPaid) &&
                (query.paid !== "unpaid" || !o.isPaid) &&
                (!ORDER_STATUSES.includes(query.status) || o.status === query.status)
        );
        return { props: { orders: shown } };
    }
    await db.connectDb();
    const filter: any = {};
    if (query.paid === "paid") filter.isPaid = true;
    if (query.paid === "unpaid") filter.isPaid = false;
    if (ORDER_STATUSES.includes(query.status)) filter.status = query.status;

    const orders = await Order.find(filter)
        .sort({ createdAt: -1 })
        .limit(100)
        .populate("user", "name email")
        .lean();

    return { props: { orders: JSON.parse(JSON.stringify(orders)) } };
}
