import Image from "next/image";
import Link from "next/link";
import { imageAt } from "@/utils/productView";

const GridCategory = ({ category, products }: any) => (
    <div className="flex flex-col bg-white p-4 md:p-5">
        <h2 className="mb-3 text-xl font-bold capitalize text-[#0f1111]">{category.name}</h2>
        <div className="grid grid-cols-2 gap-3">
            {products.slice(0, 4).map((product: any) => (
                <Link href={`/product/${product.slug}`} key={product._id} className="group">
                    <div className="relative aspect-square bg-white">
                        <Image unoptimized fill src={imageAt(product.subProducts[0].images[0]?.url, 300)} alt={product.name} className="object-contain p-1" />
                    </div>
                    <span className="mt-1 block truncate text-xs text-[#0f1111] group-hover:text-[#c7511f]">{product.name}</span>
                </Link>
            ))}
        </div>
        <Link href={`/browse?category=${category._id}`} className="mt-auto pt-3 text-sm text-[#007185] hover:text-[#c7511f] hover:underline">
            See more
        </Link>
    </div>
);

export default GridCategory;
