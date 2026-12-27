import Link from "next/link";
import { Navigation } from "swiper";
import { Swiper, SwiperSlide } from "swiper/react";
import ProductCard from "./Home/productCard/ProductCard";

import "swiper/css";
import "swiper/css/navigation";

const ProductRow = ({ title, products, href }: { title: string; products: any[]; href?: string }) => {
    if (!products.length) return null;
    return (
        <section className="bg-white p-4 md:p-5">
            <div className="mb-3 flex items-baseline gap-4">
                <h2 className="text-xl font-bold text-[#0f1111] first-letter:uppercase">{title}</h2>
                {href && <Link href={href} className="text-sm text-[#007185] hover:text-[#c7511f] hover:underline">See more</Link>}
            </div>
            <Swiper
                slidesPerView={2}
                spaceBetween={12}
                navigation
                modules={[Navigation]}
                className="products-swiper"
                breakpoints={{ 768: { slidesPerView: 3 }, 1024: { slidesPerView: 4 }, 1440: { slidesPerView: Math.min(6, Math.max(4, products.length)) } }}
            >
                {products.map((product) => (
                    <SwiperSlide key={product._id} style={{ height: "auto" }}>
                        <ProductCard product={product} />
                    </SwiperSlide>
                ))}
            </Swiper>
        </section>
    );
};

export default ProductRow;
