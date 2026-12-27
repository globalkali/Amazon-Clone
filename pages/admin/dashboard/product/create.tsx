import Layout from "@/components/admin/layout/Layout";
import PageHeader from "@/components/admin/ui/PageHeader";
import Card from "@/components/admin/ui/Card";
import CreateProduct from "@/components/admin/product/CreateProduct";
import db from "../../../../utils/db";
import Product from "../../../../models/Product";
import Category from "../../../../models/Category";
import { useEffect, useState } from "react";
import axios from "axios";
import { isDemo } from "../../../../utils/demo";
import { store } from "../../../../utils/demoStore";

const initialState = {
    name: "",
    description: "",
    brand: "",
    sku: "",
    discount: 0,
    images: [],
    description_images: [],
    parent: "",
    category: "",
    subCategories: [],
    color: {
        color: "",
        image: "",
    },
    sizes: [
        {
            size: "",
            qty: "",
            price: "",
        },
    ],
    details: [
        {
            name: "",
            value: "",
        },
    ],
    questions: [
        {
            question: "",
            answer: "",
        },
    ],
    shippingFee: "",
};

const Create = ({ parents, categories }: any) => {
    const [product, setProduct] = useState(initialState);
    const [subs, setSubs] = useState([]);
    const [colorImage, setColorImage] = useState("");
    const [images, setImages] = useState([]);
    const [description_images, setDescription_images] = useState("");
    const [loading, setLoading] = useState(false);


    useEffect(() => {    
        async function getParentData() {
            const { data } = await axios.get(`/api/product/${product.parent || ""}`);
            if(data) {
                setProduct({
                    ...product,
                    name: data.name,
                    description: data.description,
                    brand: data.brand,
                    category: data.category,
                    subCategories: data.subCategories,
                    questions: data.questions,
                    details: data.details,
                    discount: data.discount
                })
            }
            // console.log('id product: ', data)
        };
        if (product.parent) {
            getParentData();
        }
    }, [product.parent]);

    useEffect(() => {
        async function getSubs() {
            try {
                const { data } = await axios.get("/api/admin/subcategory", {
                    params: {
                        category: product.category,
                    },
                });
                setSubs(data);
            } catch (error) {
                setSubs([]); // keep the form usable if the list cannot be loaded
            }
        }
        getSubs();
    }, [product.category]);

    return (
        <Layout>
            <PageHeader title="Add product" description="Create a new product, or a new style of an existing one." />
            <Card>
            <CreateProduct
                parents={parents}
                product={product}
                setProduct={setProduct}
                categories={categories}
                subs={subs}
                images={images}
                setImages={setImages}
                setColorImage={setColorImage}
                colorImage={colorImage}
                setLoading={setLoading}
                loading={loading}
                initialProduct={initialState}
            />
            </Card>
        </Layout>
    );
};

export default Create;

export async function getServerSideProps(ctx: any) {
    if (isDemo()) {
        return { props: { parents: store().products, categories: store().categories } };
    }
    await db.connectDb();
    const results = await Product.find().select("name subProducts").lean();
    const categories = await Category.find().lean();
    db.disconnectDb();

    return {
        props: {
            parents: JSON.parse(JSON.stringify(results)),
            categories: JSON.parse(JSON.stringify(categories)),
        },
    };
}
