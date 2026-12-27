import Layout from "@/components/admin/layout/Layout";
import PageHeader from "@/components/admin/ui/PageHeader";
import Card from "@/components/admin/ui/Card";
import DataTable, { td } from "@/components/admin/ui/DataTable";
import Badge, { Tone } from "@/components/admin/ui/Badge";
import Notice from "@/components/admin/ui/Notice";
import CouponForm from "@/components/admin/coupons/CouponForm";
import axios from "axios";
import { useState } from "react";
import db from "../../../utils/db";
import Coupon from "../../../models/Coupon";
import { formatDate } from "../../../utils/format";
import { isDemo } from "../../../utils/demo";
import { store } from "../../../utils/demoStore";

const dateOnly = (value: string) => String(value).slice(0, 10);

const couponState = (c: any): { label: string; tone: Tone } => {
    const today = new Date().toISOString().slice(0, 10);
    if (today < dateOnly(c.startDate)) return { label: "Scheduled", tone: "blue" };
    if (today > dateOnly(c.endDate)) return { label: "Expired", tone: "gray" };
    return { label: "Active", tone: "green" };
};

const Coupons = ({ coupons }: any) => {
    const [rows, setRows] = useState<any[]>(coupons);
    const [editing, setEditing] = useState<string | null>(null);
    const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

    const run = async (request: () => Promise<any>) => {
        try {
            const { data } = await request();
            setRows(data.coupons);
            setNotice({ ok: true, text: data.message });
            setEditing(null);
        } catch (error: any) {
            setNotice({ ok: false, text: error?.response?.data?.message || "Something went wrong." });
        }
    };

    return (
        <Layout>
            <PageHeader title="Coupons" description="Discount codes customers can apply at checkout." />
            {notice && <Notice ok={notice.ok}>{notice.text}</Notice>}
            <Card title="New coupon" className="mb-6">
                <CouponForm submitLabel="Create coupon" onSubmit={(v) => run(() => axios.post("/api/admin/coupon", v))} />
            </Card>
            <Card title="All coupons" padded={false}>
                <DataTable head={["Code", "Discount", "Starts", "Ends", "Status", ""]} isEmpty={rows.length === 0} empty="No coupons yet.">
                    {rows.map((c) => {
                        const state = couponState(c);
                        return editing === c._id ? (
                            <tr key={c._id} className="bg-amber-50/40">
                                <td colSpan={6} className="px-5 py-4">
                                    <CouponForm
                                        submitLabel="Save changes"
                                        initial={{
                                            coupon: c.coupon,
                                            discount: c.discount,
                                            startDate: dateOnly(c.startDate),
                                            endDate: dateOnly(c.endDate),
                                        }}
                                        onSubmit={(v) => run(() => axios.put(`/api/admin/coupon/${c._id}`, v))}
                                        onCancel={() => setEditing(null)}
                                    />
                                </td>
                            </tr>
                        ) : (
                            <tr key={c._id} className="hover:bg-gray-50">
                                <td className={`${td} font-mono font-medium`}>{c.coupon}</td>
                                <td className={td}>{c.discount}% off</td>
                                <td className={td}>{formatDate(c.startDate)}</td>
                                <td className={td}>{formatDate(c.endDate)}</td>
                                <td className={td}>
                                    <Badge tone={state.tone}>{state.label}</Badge>
                                </td>
                                <td className={`${td} text-right space-x-3`}>
                                    <button className="text-sm text-blue-700 hover:underline" onClick={() => setEditing(c._id)}>
                                        Edit
                                    </button>
                                    <button
                                        className="text-sm text-red-700 hover:underline"
                                        onClick={() => {
                                            if (confirm(`Delete coupon ${c.coupon}?`)) {
                                                run(() => axios.delete(`/api/admin/coupon/${c._id}`));
                                            }
                                        }}
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        );
                    })}
                </DataTable>
            </Card>
        </Layout>
    );
};

export default Coupons;

export async function getServerSideProps() {
    if (isDemo()) {
        return { props: { coupons: store().coupons } };
    }
    await db.connectDb();
    const coupons = await Coupon.find({}).sort({ createdAt: -1 }).lean();
    return { props: { coupons: JSON.parse(JSON.stringify(coupons)) } };
}
