import CarouselContainer from "@/components/Home/CarouselContainer";
import Footer from "@/components/Footer";
import Header from "@/components/Header/Header";
import MenuSideBar from "@/components/Header/MenuSidebar";
import Product from "@/models/Product";
import Category from "@/models/Category";
import ProductRow from "@/components/ProductRow";
import CategoriesProduct from "@/components/Home/CategoriesProduct/CategoriesProducts";
import db from "../utils/db";
import { isDemo } from "../utils/demo";
import { store } from "../utils/demoStore";

export default function Home({ products }: any) {
    // One group per category, in the order the categories first appear.
    const groups = Object.values(
        products.reduce((all: any, product: any) => {
            if (!product.category) return all;
            (all[product.category._id] ||= { category: product.category, products: [] }).products.push(product);
            return all;
        }, {})
    ) as any[];

    return (
        <>
            <Header title="Full Amazon Clone React" />
            <main className="max-w-screen-2xl mx-auto bg-gray-100">
                <CarouselContainer />
                <CategoriesProduct groups={groups} />
                <div className="z-10 relative space-y-5 px-4 pb-6">
                    {groups.map((group) => (
                        <ProductRow
                            key={group.category._id}
                            title={group.category.name}
                            products={group.products}
                            href={`/browse?category=${group.category._id}`}
                        />
                    ))}
                </div>
            </main>
            <Footer />
            <MenuSideBar />
        </>
    );
}

export const getServerSideProps = async (context: any) => {
    if (isDemo()) {
        return { props: { products: store().products } };
    }
    await db.connectDb();
    const products = await Product.find()
        .populate({ path: "category", model: Category })
        .sort({ updatedAt: -1 })
        .lean();
    db.disconnectDb();
    return {
        props: {
            products: JSON.parse(JSON.stringify(products)),
        },
    };
};
