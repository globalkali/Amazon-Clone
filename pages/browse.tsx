import Category from "@/models/Category";
import Product from "@/models/Product";
import SubCategory from "@/models/SubCategory";
import db from "@/utils/db";
import mongoose from "mongoose";
import { isDemo } from "@/utils/demo";
import * as demo from "@/utils/demoStore";
import { filterArray, removeDublicates, randomize } from "@/utils/array_utils";
import { escapeRegex, toggleChoice } from "@/utils/productView";
import { findProducts, popularProducts } from "@/utils/productQueries";
import ProductRow from "@/components/ProductRow";
import Header from "@/components/Header/Header";
import Footer from "@/components/Footer";
import MenuSideBar from "@/components/Header/MenuSidebar";
import Link from "next/link";
import ProductCard from "@/components/Home/productCard/ProductCard";
import { ChevronRightIcon } from "@heroicons/react/24/solid";
import CategoriesFilter from "@/components/browse/categoriesFilter/CategoriesFilter";
import SizesFilter from "@/components/browse/sizesFilter/SizesFilter";
import ColorsFilter from "@/components/browse/colorsFilter/ColorsFilter";
import BrandsFilter from "@/components/browse/brandsFilter/BrandsFilter";
import StylesFilter from "@/components/browse/stylesFilter/StylesFilter";
import MaterialsFilter from "@/components/browse/materialsFilter/MaterialsFilter";
import GenderFilter from "@/components/browse/genderFilter/GenderFilter";
import HeadingFilter from "@/components/browse/headingFilter/HeadingFilter";
import { useRouter } from "next/router";
import { Pagination } from "@mui/material";
import { useState } from "react";
// import DotLoaderSpinner from "@/components/loaders/dotLoader/DotLoaderSpinner";

const Browse = ({
    categories,
    subCategories,
    products,
    sizes,
    colors,
    brands,
    styles,
    materials,
    paginationCount,
    totalProducts,
    exact,
    recommended,
}: any) => {
    const router = useRouter();
    // const [loading, setloading] = useState(false);

    const filter = ({
        search,
        category,
        brand,
        style,
        size,
        color,
        material,
        gender,
        price,
        shipping,
        rating,
        sort,
        page,
    }: any) => {
        const path = router.pathname;
        const { query } = router;

        if (search) query.search = search;
        if (category) query.category = category;
        if (brand) query.brand = brand;
        if (style) query.style = style;
        if (size) query.size = size;
        if (color) query.color = color;
        if (material) query.material = material;
        if (gender) query.gender = gender;
        if (price) query.price = price;
        if (shipping) query.shipping = shipping;
        if (rating) query.rating = rating;
        if (sort) query.sort = sort;
        // A new filter starts again from the first page.
        if (page) query.page = page;
        else delete query.page;
        router.push({
            pathname: path,
            query: query,
        });
    };

    const categoryHandler = (category: any) => {
        filter({ category });
    };
    const brandHandler = (brand: any) => {
        filter({ brand });
    };
    const styleHandler = (style: any) => {
        filter({ style });
    };
    const sizeHandler = (size: any) => {
        filter({ size });
    };
    const colorHandler = (color: any) => {
        filter({ color });
    };
    const materialHandler = (material: any) => {
        filter({ material });
    };
    const genderHandler = (gender: any) => {
        filter({ gender });
    };

    // function throttle(fn: any, delay: any) {
    //     let lastInvoke: any = null;
    //     console.log('throttle',delay);

    //     return (...args: any[]) => {
    //         console.log('not invoke',args[0]);
    //         if (lastInvoke + delay < Date.now()) {
    //             console.log('invoke ', args[0]);
    //             lastInvoke = Date.now();
    //             fn(args[0]);
    //         }
    //     };
    // }

    function debounce(fn: any, delay: any) {
        let timeout: any = null;
        return (...args: any) => {
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                fn(args[0]);
            }, delay);
        };
    }

    const priceHandler = (price: any, type: any, delay: any) => {
        let priceQuery = router.query.price?.split("_") || "";
        let min = priceQuery[0] || "";
        let max = priceQuery[1] || "";
        let newPrice = "";
        if (type == "min") {
            newPrice = `${price}_${max}`;
        } else {
            newPrice = `${min}_${price}`;
        }
        let filterPrice = debounce((price: any) => filter(price), delay);
        filterPrice({ price: newPrice });
    };

    const multiPriceHandler = (min: any, max: any) => {
        filter({ price: `${min}_${max}` });
    };

    const shippingHandler = (shipping: any) => {
        filter({ shipping });
    };
    const ratingHandler = (rating: any) => {
        filter({ rating });
    };
    const sortHandler = (sort: any) => {
        if (sort == "") {
            filter({ sort: {} });
        } else {
            filter({ sort });
        }
    };
    const pageHandler = (e: any, page: any) => {
        filter({ page });
    };

    const replaceQuery = (queryName: any, value: any) => {
        // A product has one category, so choosing another one replaces it.
        if (queryName === "category") {
            const active = router.query.category === value;
            return { active, result: active ? {} : value };
        }
        return toggleChoice(router.query[queryName], value);
    };

    const [showFilters, setShowFilters] = useState(false);
    const categoryName = categories.find((c: any) => c._id == router.query.category)?.name;
    const heading = router.query.search ? `Results for "${router.query.search}"` : categoryName || "All products";

    return (
        <>
            {/* {loading && <DotLoaderSpinner loading={loading} />} */}
            <Header title={heading} />
            <main className="mx-auto max-w-[1500px] bg-white px-4 py-4 text-[#0f1111]">
                <div className="flex items-center text-xs text-[#565959]">
                    <Link href="/" className="hover:underline">Home</Link>
                    <ChevronRightIcon className="mx-1 h-3 w-3" />
                    <Link href="/browse" className="hover:underline">All products</Link>
                    {categoryName && (
                        <>
                            <ChevronRightIcon className="mx-1 h-3 w-3" />
                            <span className="capitalize">{categoryName}</span>
                        </>
                    )}
                </div>

                <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2 border-b pb-3">
                    <h1 className="text-xl font-bold first-letter:uppercase">{heading}</h1>
                    <span className="text-sm text-[#565959]">{totalProducts} {totalProducts === 1 ? "product" : "products"}</span>
                </div>

                {!exact && products.length > 0 && (
                    <p className="mt-3 text-sm text-[#565959]">No exact match for &quot;{router.query.search}&quot;. Showing related products.</p>
                )}

                <div className="mt-4 grid gap-6 md:grid-cols-[220px_1fr]">
                    <div>
                        <button
                            type="button"
                            aria-expanded={showFilters}
                            onClick={() => setShowFilters((open) => !open)}
                            className="w-full rounded-lg border border-gray-400 py-2 text-sm shadow-sm md:hidden"
                        >
                            {showFilters ? "Hide filters" : "Show filters"}
                        </button>
                        <div className={`${showFilters ? "flex" : "hidden"} flex-col text-sm md:sticky md:top-2 md:flex md:max-h-screen md:overflow-y-auto md:pr-2`}>
                            {Object.keys(router.query).length > 0 && (
                                <button type="button" onClick={() => router.push("/browse")} className="mt-3 self-start text-[#007185] hover:text-[#c7511f] hover:underline md:mt-0">
                                    Clear all filters
                                </button>
                            )}
                            <CategoriesFilter
                                categories={categories}
                                subCategories={subCategories}
                                categoryHandler={categoryHandler}
                                replaceQuery={replaceQuery}
                            />
                            {brands.length > 0 && <BrandsFilter brands={brands} brandHandler={brandHandler} replaceQuery={replaceQuery} />}
                            <GenderFilter genderHandler={genderHandler} replaceQuery={replaceQuery} />
                            {colors.length > 0 && <ColorsFilter colors={colors} colorHandler={colorHandler} replaceQuery={replaceQuery} />}
                            {sizes.length > 0 && <SizesFilter sizes={sizes} sizeHandler={sizeHandler} replaceQuery={replaceQuery} />}
                            {styles.length > 0 && <StylesFilter styles={styles} styleHandler={styleHandler} replaceQuery={replaceQuery} />}
                            {materials.length > 0 && <MaterialsFilter materials={materials} materialHandler={materialHandler} replaceQuery={replaceQuery} />}
                        </div>
                    </div>

                    <div className="min-w-0">
                        <HeadingFilter
                            priceHandler={priceHandler}
                            multiPriceHandler={multiPriceHandler}
                            shippingHandler={shippingHandler}
                            ratingHandler={ratingHandler}
                            sortHandler={sortHandler}
                            replaceQuery={replaceQuery}
                        />
                        {products.length > 0 ? (
                            <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-4">
                                {products.map((product: any) => (
                                    <ProductCard product={product} key={product._id} />
                                ))}
                            </div>
                        ) : (
                            <p className="py-16 text-center">
                                {router.query.search ? `Nothing found for "${router.query.search}".` : "No products match these filters."}{" "}
                                <Link href="/browse" className="text-[#007185] hover:underline">Show all products</Link>
                            </p>
                        )}
                        <ProductRow title="You may also like" products={recommended} />
                        {paginationCount > 1 && (
                            <div className="my-6 flex justify-center">
                                <Pagination count={paginationCount} variant="outlined" shape="rounded" page={Number(router.query.page) || 1} onChange={pageHandler} />
                            </div>
                        )}
                    </div>
                </div>
            </main>
            <Footer />
            <MenuSideBar />
        </>
    );
};

export default Browse;

export async function getServerSideProps(context: any) {
    const { query } = context;
    const searchQuery = String(query.search || "").trim();
    const categoryQuery = query.category || "";
    const priceQuery = query.price?.split("_") || "";
    const shippingQuery = query.shipping || 0;
    const ratingQuery = query.rating || "";
    const sortQuery = query.sort || "";
    const pageSize = 12;
    if (isDemo()) {
        const found = searchQuery ? await findProducts(searchQuery) : null;
        const props = demo.browseProducts(query, pageSize, found?.products.map((p: any) => p._id));
        const recommended = props.products.length ? [] : await popularProducts(8);
        return { props: { ...props, exact: found ? found.exact : true, recommended } };
    }
    const page = Math.max(1, Number(query.page) || 1);
    // --------------------------------------------------
    const brandQuery = query.brand?.split("_") || "";
    const brandRegex = `^${escapeRegex(brandQuery[0])}`;
    const brandSearchRegex = createRegex(brandQuery, brandRegex);
    // --------------------------------------------------
    const styleQuery = query.style?.split("_") || "";
    const styleRegex = `^${escapeRegex(styleQuery[0])}`;
    const styleSearchRegex = createRegex(styleQuery, styleRegex);
    // --------------------------------------------------
    const sizeQuery = query.size?.split("_") || "";
    const sizeRegex = `^${escapeRegex(sizeQuery[0])}`;
    const sizeSearchRegex = createRegex(sizeQuery, sizeRegex);
    // --------------------------------------------------
    const colorQuery = query.color?.split("_") || "";
    const colorRegex = `^${escapeRegex(colorQuery[0])}`;
    const colorSearchRegex = createRegex(colorQuery, colorRegex);
    // --------------------------------------------------
    const materialQuery = query.material?.split("_") || "";
    const materialRegex = `^${escapeRegex(materialQuery[0])}`;
    const materialSearchRegex = createRegex(materialQuery, materialRegex);
    // --------------------------------------------------
    // --------------------------------------------------
    const genderQuery = query.gender?.split("_") || "";
    const genderRegex = `^${escapeRegex(genderQuery[0])}`;
    const genderSearchRegex = createRegex(genderQuery, genderRegex);
    // --------------------------------------------------
    const found: any = searchQuery ? await findProducts(searchQuery) : null;
    const foundIds = found?.products.map((p: any) => p._id) || [];
    const search = found ? { _id: { $in: foundIds } } : {};
    const category =
        categoryQuery && categoryQuery !== ""
            ? { category: mongoose.isValidObjectId(categoryQuery) ? new mongoose.Types.ObjectId(categoryQuery) : null }
            : {};
    // const brand = brandQuery && brandQuery !== "" ? { brand: brandQuery } : {};
    const style =
        styleQuery && styleQuery !== ""
            ? {
                  "details.value": {
                      $regex: styleSearchRegex,
                      $options: "i",
                  },
              }
            : {};
    const size =
        sizeQuery && sizeQuery !== ""
            ? {
                  "subProducts.sizes.size": {
                      $regex: sizeSearchRegex,
                      $options: "i",
                  },
              }
            : {};
    const color =
        colorQuery && colorQuery !== ""
            ? {
                  "subProducts.color.color": {
                      $regex: colorSearchRegex,
                      $options: "i",
                  },
              }
            : {};
    const brand =
        brandQuery && brandQuery !== ""
            ? {
                  brand: {
                      $regex: brandSearchRegex,
                      $options: "i",
                  },
              }
            : {};
    const material =
        materialQuery && materialQuery !== ""
            ? {
                  "details.value": {
                      $regex: materialSearchRegex,
                      $options: "i",
                  },
              }
            : {};
    const gender =
        genderQuery && genderQuery !== ""
            ? {
                  "details.value": {
                      $regex: genderSearchRegex,
                      $options: "i",
                  },
              }
            : {};
    const price =
        priceQuery && priceQuery !== ""
            ? {
                  currentPrice: {
                      $gte: Number(priceQuery[0]) || 0,
                      $lte: Number(priceQuery[1]) || Infinity,
                  },
              }
            : {};
    const shipping =
        shippingQuery && shippingQuery == "0"
            ? {
                  shipping: 0,
              }
            : {};
    const rating =
        ratingQuery && ratingQuery !== ""
            ? {
                  rating: {
                      $gte: Number(ratingQuery),
                  },
              }
            : {};

    const sort: any =
        sortQuery == ""
            ? {}
            : sortQuery == "popular"
            ? { rating: -1, "subProducts.sold": -1 }
            : sortQuery == "newest"
            ? { createdAt: -1 }
            : sortQuery == "topSelling"
            ? { "subProducts.sold": -1 }
            : sortQuery == "topReviewed"
            ? { rating: -1 }
            : sortQuery == "priceHighToLow"
            ? { currentPrice: -1 }
            : sortQuery == "priceLowToHight"
            ? { currentPrice: 1 }
            : {};
    // --------------------------------------------------
    function createRegex(data: any, styleRegex: any) {
        if (data.length > 1) {
            for (let i = 1; i < data.length; i++) {
                styleRegex += `|^${escapeRegex(data[i])}`;
            }
        }
        return styleRegex;
    }
    // --------------------------------------------------
    await db.connectDb();
    // The price shown on the card (see listedPrice in utils/price.js).
    const matching: any[] = [
        { $match: { ...search, ...category, ...brand, ...size, ...color, ...shipping, ...rating, $and: [{}, style, material, gender] } },
        {
            $addFields: {
                currentPrice: {
                    $round: [
                        {
                            $let: {
                                vars: { s: { $arrayElemAt: ["$subProducts", 0] } },
                                in: { $multiply: [{ $min: "$$s.sizes.price" }, { $subtract: [1, { $divide: [{ $ifNull: ["$$s.discount", 0] }, 100] }] }] },
                            },
                        },
                        2,
                    ],
                },
            },
        },
        { $match: price },
        // Best match first, unless another order was chosen.
        ...(found ? [{ $addFields: { matchRank: { $indexOfArray: [foundIds, "$_id"] } } }] : []),
    ];
    // _id last keeps the pages stable when products tie.
    let productsDb = await Product.aggregate([
        ...matching,
        { $sort: { ...(found && !sortQuery ? { matchRank: 1 } : sort), _id: 1 } },
        { $skip: pageSize * (page - 1) },
        { $limit: pageSize },
    ]);
    // A mixed order suits browsing, but not search results.
    let products = sortQuery || found ? productsDb : randomize(productsDb);
    const recommended = products.length ? [] : await popularProducts(8);
    let categories = await Category.find().lean();
    let subCategories = await SubCategory.find()
        .populate({ path: "parent", model: Category })
        .lean();
    let colors = await Product.find({ ...category }).distinct(
        "subProducts.color.color"
    );
    let brandsDb = await Product.find({ ...category }).distinct("brand");
    let sizes = await Product.find({ ...category }).distinct(
        "subProducts.sizes.size"
    );
    let details = await Product.find({ ...category }).distinct("details");
    let stylesDb = filterArray(details, "Style");
    let materialsDb = filterArray(details, "Material");
    let styles = removeDublicates(stylesDb);
    let materials = removeDublicates(materialsDb);
    let brands = removeDublicates(brandsDb);
    const [counted] = await Product.aggregate([...matching, { $count: "total" }]);
    const totalProducts = counted?.total || 0;

    return {
        props: {
            categories: JSON.parse(JSON.stringify(categories)),
            products: JSON.parse(JSON.stringify(products)),
            subCategories: JSON.parse(JSON.stringify(subCategories)),
            sizes,
            colors,
            brands,
            styles,
            materials,
            paginationCount: Math.ceil(totalProducts / pageSize),
            totalProducts,
            exact: found ? found.exact : true,
            recommended: JSON.parse(JSON.stringify(recommended)),
        },
    };
}
