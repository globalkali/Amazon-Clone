import Layout from "@/components/admin/layout/Layout";
import PageHeader from "@/components/admin/ui/PageHeader";
import StatCard from "@/components/admin/dashboard/StatCard";
import SalesChart from "@/components/admin/dashboard/SalesChart";
import LatestOrders from "@/components/admin/dashboard/LatestOrders";
import { BanknotesIcon, CubeIcon, ShoppingBagIcon, UsersIcon } from "@heroicons/react/24/outline";
import db from "../../../utils/db";
import Order from "../../../models/Order";
import User from "../../../models/User";
import Product from "../../../models/Product";
import { last7DaysSales, totalRevenue } from "../../../utils/stats";
import { formatCurrency } from "../../../utils/format";
import { isDemo } from "../../../utils/demo";
import { store } from "../../../utils/demoStore";

const Dashboard = ({ stats, sales, latestOrders }: any) => {
    return (
        <Layout>
            <PageHeader title="Dashboard" description="An overview of your store's sales, orders and customers." />
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
                <StatCard label="Revenue" value={formatCurrency(stats.revenue)} hint="From paid orders" Icon={BanknotesIcon} />
                <StatCard label="Orders" value={stats.orders} hint="All time" Icon={ShoppingBagIcon} />
                <StatCard label="Customers" value={stats.users} hint="Registered accounts" Icon={UsersIcon} />
                <StatCard label="Products" value={stats.products} hint="In the catalog" Icon={CubeIcon} />
            </div>
            <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
                <div className="xl:col-span-2">
                    <SalesChart days={sales} />
                </div>
                <div className="xl:col-span-3">
                    <LatestOrders orders={latestOrders} />
                </div>
            </div>
        </Layout>
    );
};

export default Dashboard;

export async function getServerSideProps() {
    if (isDemo()) {
        return {
            props: {
                stats: { revenue: totalRevenue(store().orders), orders: store().orders.length, users: store().users.length, products: store().products.length },
                sales: last7DaysSales(store().orders),
                latestOrders: store().orders.slice(0, 5),
            },
        };
    }
    await db.connectDb();
    const weekAgo = new Date();
    weekAgo.setUTCDate(weekAgo.getUTCDate() - 7);

    const [orders, users, products, paidOrders, recentOrders, latest] = await Promise.all([
        Order.countDocuments(),
        User.countDocuments(),
        Product.countDocuments(),
        Order.find({ isPaid: true }).select("total isPaid createdAt").lean(),
        Order.find({ isPaid: true, createdAt: { $gte: weekAgo } }).select("total isPaid createdAt").lean(),
        Order.find({}).sort({ createdAt: -1 }).limit(5).populate("user", "name email").lean(),
    ]);

    return {
        props: {
            stats: JSON.parse(JSON.stringify({ revenue: totalRevenue(paidOrders), orders, users, products })),
            sales: JSON.parse(JSON.stringify(last7DaysSales(recentOrders))),
            latestOrders: JSON.parse(JSON.stringify(latest)),
        },
    };
}
