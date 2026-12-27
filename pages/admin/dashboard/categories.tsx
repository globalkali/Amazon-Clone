import Layout from "@/components/admin/layout/Layout";
import PageHeader from "@/components/admin/ui/PageHeader";
import Card from "@/components/admin/ui/Card";
import db from "../../../utils/db";
import Category from "../../../models/Category";
import SubCategory from "../../../models/SubCategory";
import { useState } from "react";
import CreateCategory from "@/components/admin/categories/CreateCategory";
import CreateSubCategory from "@/components/admin/subcategory/CreateSubCategory";
import { isDemo } from "../../../utils/demo";
import { store } from "../../../utils/demoStore";

// Categories and their sub-categories are managed together on this page.
const Categories = ({ categories, subCategories }: any) => {
    const [cats, setCats] = useState<any[]>(categories);
    const [subs, setSubs] = useState<any[]>(subCategories);

    return (
        <Layout>
            <PageHeader title="Categories" description="Organise the catalog into categories and their sub-categories." />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <Card>
                    <CreateCategory setCategories={setCats} />
                </Card>
                <Card>
                    <CreateSubCategory setSubCategories={setSubs} categories={cats} />
                </Card>
            </div>
            <Card title={`All categories (${cats.length})`} padded={false}>
                {cats.length === 0 && <p className="px-5 py-8 text-center text-sm text-gray-500">No categories yet.</p>}
                <ul className="divide-y divide-gray-100">
                    {cats.map((cat: any) => {
                        const children = subs.filter((s: any) => String(s.parent) === String(cat._id));
                        return (
                            <li key={cat._id} className="px-5 py-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                                <span className="w-40 font-medium capitalize">{cat.name}</span>
                                <div className="flex flex-wrap gap-2">
                                    {children.length === 0 ? (
                                        <span className="text-xs text-gray-400">No sub-categories</span>
                                    ) : (
                                        children.map((s: any) => (
                                            <span key={s._id} className="rounded-full border border-gray-200 bg-gray-50 px-2.5 py-0.5 text-xs text-gray-700">
                                                {s.name}
                                            </span>
                                        ))
                                    )}
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </Card>
        </Layout>
    );
};

export default Categories;

export async function getServerSideProps() {
    if (isDemo()) {
        return { props: { categories: store().categories, subCategories: store().subCategories } };
    }
    await db.connectDb();
    const categories = await Category.find({}).sort({ updatedAt: -1 }).lean();
    const subCategories = await SubCategory.find({}).sort({ updatedAt: -1 }).lean();

    return {
        props: {
            categories: JSON.parse(JSON.stringify(categories)),
            subCategories: JSON.parse(JSON.stringify(subCategories)),
        },
    };
}
