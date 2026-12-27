import Link from "next/link";
import Card from "../ui/Card";
import DataTable, { td, tdRight } from "../ui/DataTable";
import Badge, { orderStatusTone } from "../ui/Badge";
import { formatCurrency, formatDate } from "../../../utils/format";

const LatestOrders = ({ orders }: { orders: any[] }) => (
    <Card
        title="Recent orders"
        padded={false}
        actions={
            <Link href="/admin/dashboard/orders" className="text-sm text-blue-700 hover:underline">
                View all
            </Link>
        }
    >
        <DataTable head={["Order", "Customer", "Date", "Status", "Total"]} rightAlign={[4]} isEmpty={orders.length === 0} empty="No orders yet.">
            {orders.map((o) => (
                <tr key={o._id} className="hover:bg-gray-50">
                    <td className={`${td} font-mono text-xs text-gray-500`}>#{String(o._id).slice(-6).toUpperCase()}</td>
                    <td className={td}>{o.user?.name || "Deleted user"}</td>
                    <td className={td}>{formatDate(o.createdAt)}</td>
                    <td className={td}>
                        <Badge tone={orderStatusTone(o.status)}>{o.status}</Badge>
                    </td>
                    <td className={tdRight}>{formatCurrency(o.total)}</td>
                </tr>
            ))}
        </DataTable>
    </Card>
);

export default LatestOrders;
