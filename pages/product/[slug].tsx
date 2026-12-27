import Footer from "@/components/Footer";
import Header from "@/components/Header/Header";
import MenuSideBar from "@/components/Header/MenuSidebar";
import ProductPage from "@/components/ProductPage/ProductPage";
import db from "@/utils/db";
import Product from "@/models/Product";
import Category from "@/models/Category";
import SubCategory from "@/models/SubCategory";
import User from "@/models/User";
import { rememberProduct } from "@/utils/recentlyViewed";
import { useEffect } from "react";
import { finalPrice } from "@/utils/price";
import { isDemo } from "@/utils/demo";
import * as demo from "@/utils/demoStore";

const DELIVERY_DAYS = 5;

const SingleProduct = ({ product, related }: any) => {
    useEffect(() => {
        rememberProduct({ slug: product.slug, name: product.name, image: product.images[0]?.url, price: product.price });
    }, [product.slug]);

    return (
        <>
            <Header title={product.name} />
            <main className="bg-white w-full">
                <ProductPage product={product} related={related} />
            </main>
            <Footer />
            <MenuSideBar />
        </>
    );
};

export default SingleProduct;

export const getServerSideProps = async (context: any) => {
    const { query } = context;
    const slug = query.slug;
    await db.connectDb();
    const product: any = isDemo() ? demo.findProductBySlug(slug) : await Product.findOne({ slug })
        .populate({ path: "category", model: Category })
        .populate({ path: "subCategories", model: SubCategory })
        .populate({ path: "reviews.reviewBy", model: User, select: "name image" })
        .lean();
    if (!product) {
        return { notFound: true };
    }
    // Fall back to the first style/size when the link has none or an invalid one.
    const style = product.subProducts[Number(query.style)] ? Number(query.style) : 0;
    let subProduct = product.subProducts[style];
    const size = subProduct.sizes[Number(query.size)] ? Number(query.size) : 0;
    const relatedFields = "name slug subProducts rating numberReviews source shipping category";
    const related = isDemo()
        ? demo.relatedProducts(product)
        : await Product.find({ category: product.category?._id, _id: { $ne: product._id } }).select(relatedFields).limit(10).lean();

    let newProduct = {
        ...product,
        style,
        images: subProduct.images,
        sizes: subProduct.sizes,
        discount: subProduct.discount,
        sku: subProduct.sku,
        colors: product.subProducts.map((p: any) => p.color),
        price: finalPrice(subProduct.sizes[size].price, subProduct.discount).toFixed(2),
        deliveryDate: new Date(Date.now() + DELIVERY_DAYS * 86400000).toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
            timeZone: "UTC",
        }),
        allSizes: product.subProducts
            .map((p: any) => p.sizes)
            .flat()
            .filter(
                (element: any, index: any, array: any) =>
                    array.findIndex((el2: any) => el2.size === element.size) ===
                    index
            ),
    };

    db.disconnectDb();

    return {
        props: {
            product: JSON.parse(JSON.stringify(newProduct)),
            related: JSON.parse(JSON.stringify(related)),
        },
    };
};
