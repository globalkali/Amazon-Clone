import Layout from "@/components/admin/layout/Layout";
import PageHeader from "@/components/admin/ui/PageHeader";
import Card from "@/components/admin/ui/Card";
import DataTable, { td } from "@/components/admin/ui/DataTable";
import Badge from "@/components/admin/ui/Badge";
import Notice from "@/components/admin/ui/Notice";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import axios from "axios";
import { getToken } from "next-auth/jwt";
import { useRouter } from "next/router";
import { useState } from "react";
import db from "../../../utils/db";
import User from "../../../models/User";
import { formatDate } from "../../../utils/format";
import { isDemo } from "../../../utils/demo";
import { store, publicUser } from "../../../utils/demoStore";

const Users = ({ users, currentUserId }: any) => {
    const router = useRouter();
    const [rows, setRows] = useState<any[]>(users);
    const [search, setSearch] = useState((router.query.q as string) || "");
    const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

    const changeRole = async (id: string, role: string) => {
        try {
            const { data } = await axios.put(`/api/admin/user/${id}`, { role });
            setRows((prev) => prev.map((u) => (u._id === id ? { ...u, role: data.user.role } : u)));
            setNotice({ ok: true, text: data.message });
        } catch (error: any) {
            setNotice({ ok: false, text: error?.response?.data?.message || "Could not update the user." });
        }
    };

    const onSearch = (e: any) => {
        e.preventDefault();
        router.push({ pathname: router.pathname, query: search ? { q: search } : {} });
    };

    return (
        <Layout>
            <PageHeader
                title="Users"
                description="Customer accounts and admin access."
                actions={
                    <form onSubmit={onSearch} className="relative">
                        <MagnifyingGlassIcon className="w-4 h-4 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                        <input
                            className="w-72 border border-gray-300 rounded-md bg-white pl-8 pr-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-amazon-orange"
                            placeholder="Search name or email"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </form>
                }
            />
            {notice && <Notice ok={notice.ok}>{notice.text}</Notice>}
            <Card padded={false}>
                <DataTable head={["Name", "Email", "Role", "Joined", ""]} isEmpty={rows.length === 0} empty="No users match your search.">
                    {rows.map((u) => {
                        const self = u._id === currentUserId;
                        return (
                            <tr key={u._id} className="hover:bg-gray-50">
                                <td className={`${td} font-medium`}>
                                    {u.name}
                                    {self && <span className="ml-2 text-xs font-normal text-gray-500">(you)</span>}
                                </td>
                                <td className={`${td} text-gray-600`}>{u.email}</td>
                                <td className={td}>
                                    <Badge tone={u.role === "admin" ? "amber" : "gray"}>{u.role === "admin" ? "Admin" : "Customer"}</Badge>
                                </td>
                                <td className={td}>{formatDate(u.createdAt)}</td>
                                <td className={`${td} text-right`}>
                                    <button
                                        className="rounded-md border border-gray-300 bg-white px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                                        disabled={self}
                                        title={self ? "You cannot change your own role" : ""}
                                        onClick={() => changeRole(u._id, u.role === "admin" ? "user" : "admin")}
                                    >
                                        {u.role === "admin" ? "Remove admin" : "Make admin"}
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

export default Users;

const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export async function getServerSideProps({ req, query }: any) {
    if (isDemo()) {
        const q = typeof query.q === "string" ? query.q.trim().toLowerCase() : "";
        const shown = store().users.filter((u: any) => !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
        return { props: { users: shown.map(publicUser), currentUserId: (await getToken({ req, secret: process.env.JWT_SECRET }))?.sub || null } };
    }
    await db.connectDb();
    const token = await getToken({
        req,
        secret: process.env.JWT_SECRET,
        secureCookie: process.env.NODE_ENV === "production",
    });

    const filter: any = {};
    if (typeof query.q === "string" && query.q.trim()) {
        const pattern = new RegExp(escapeRegex(query.q.trim()), "i");
        filter.$or = [{ name: pattern }, { email: pattern }];
    }
    const users = await User.find(filter)
        .select("name email role createdAt")
        .sort({ createdAt: -1 })
        .limit(100)
        .lean();

    return {
        props: {
            users: JSON.parse(JSON.stringify(users)),
            currentUserId: token?.sub || null,
        },
    };
}
