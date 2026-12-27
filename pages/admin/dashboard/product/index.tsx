import Layout from "@/components/admin/layout/Layout";
import PageHeader from "@/components/admin/ui/PageHeader";
import Link from "next/link";
import Category from "@/models/Category";
import Product from "@/models/Product";
import db from "@/utils/db";
import { isDemo } from "../../../../utils/demo";
import { store } from "../../../../utils/demoStore";
import AllProduct from "@/components/admin/product/index";

const Products = ({ products }: any) => {
    // console.log('products: ', products)
    return (
        <Layout>
            <PageHeader
                title="Products"
                description={`${products.length} products in the catalog.`}
                actions={
                    <Link
                        href="/admin/dashboard/product/create"
                        className="rounded-md border border-yellow-600 bg-amazon-orange px-4 py-1.5 text-sm font-medium text-amazon-blue_dark hover:bg-amber-400"
                    >
                        Add product
                    </Link>
                }
            />
            <AllProduct products={products} />
        </Layout>
    );
};

export default Products;

export const getServerSideProps = async (ctx: any) => {
    if (isDemo()) {
        return { props: { products: store().products } };
    }
    await db.connectDb();
    const products = await Product.find({})
        .populate({ path: "category", model: Category })
        .sort({ updatedAt: -1 })
        .lean();
    await db.disconnectDb();

    return {
        props: {
            products: JSON.parse(JSON.stringify(products)),
        },
    };
};
