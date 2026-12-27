import Image from "next/image";
import Link from "next/link";
import Card from "../ui/Card";
import DataTable, { td, tdRight } from "../ui/DataTable";
import Badge from "../ui/Badge";
import { formatCurrency, formatDate } from "../../../utils/format";

const lowestPrice = (product: any) => {
    const prices = (product.subProducts?.[0]?.sizes || []).map((s: any) => Number(s.price)).filter((p: number) => !Number.isNaN(p));
    return prices.length ? Math.min(...prices) : 0;
};

const stock = (product: any) =>
    (product.subProducts || []).reduce(
        (sum: number, sp: any) => sum + (sp.sizes || []).reduce((s: number, size: any) => s + (Number(size.qty) || 0), 0),
        0
    );

const AllProducts = ({ products }: any) => (
    <Card padded={false}>
        <DataTable head={["Product", "SKU", "Category", "Price", "Discount", "Stock", "Added", ""]} rightAlign={[3, 5]} isEmpty={products.length === 0} empty="No products yet.">
            {products.map((product: any) => {
                const image = product.subProducts?.[0]?.images?.[0]?.url;
                const qty = stock(product);
                const discount = product.subProducts?.[0]?.discount || 0;
                return (
                    <tr key={product._id} className="hover:bg-gray-50">
                        <td className={td}>
                            <div className="flex items-center gap-3">
                                <div className="relative w-10 h-10 shrink-0 overflow-hidden rounded border border-gray-200 bg-gray-50">
                                    {image && <Image src={image} alt={product.name} fill className="object-cover" sizes="40px" />}
                                </div>
                                <span className="font-medium">{product.name}</span>
                            </div>
                        </td>
                        <td className={`${td} font-mono text-xs text-gray-500`}>{product.subProducts?.[0]?.sku || "-"}</td>
                        <td className={`${td} capitalize`}>{product.category?.name || "-"}</td>
                        <td className={tdRight}>{formatCurrency(lowestPrice(product))}</td>
                        <td className={td}>{discount ? <Badge tone="amber">{discount}% off</Badge> : <span className="text-gray-400">-</span>}</td>
                        <td className={tdRight}>
                            <span className={qty === 0 ? "text-red-600 font-medium" : ""}>{qty}</span>
                        </td>
                        <td className={td}>{formatDate(product.createdAt)}</td>
                        <td className={`${td} text-right`}>
                            <Link href={`/product/${product.slug}`} target="_blank" className="text-sm text-blue-700 hover:underline">
                                View
                            </Link>
                        </td>
                    </tr>
                );
            })}
        </DataTable>
    </Card>
);

export default AllProducts;
