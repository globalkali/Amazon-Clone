import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import Price from "@/components/ui/Price";
import Stars from "@/components/ui/Stars";
import { finalPrice } from "@/utils/price";
import { imageAt } from "@/utils/productView";

const MAX_SWATCHES = 4;

const ProductCard = ({ product }: any) => {
    const [active, setActive] = useState(0);
    const style = product.subProducts[active] || product.subProducts[0];
    const before = Math.min(...style.sizes.map((s: any) => Number(s.price)));
    const href = `/product/${product.slug}?style=${active}`;
    const photoStyles = product.subProducts.map((p: any, i: number) => ({ ...p, i })).filter((p: any) => p.color?.image);
    const extra = photoStyles.length - MAX_SWATCHES;

    return (
        <div className="flex h-full flex-col rounded border border-gray-200 bg-white overflow-hidden">
            <Link href={href} className="relative block aspect-square bg-white">
                <Image
                    unoptimized
                    fill
                    src={imageAt(style.images[0]?.url, 400)}
                    alt={product.name}
                    className="object-contain p-3"
                />
            </Link>
            <div className="flex flex-1 flex-col gap-1.5 p-3">
                <Link href={href} className="clamp-2 text-sm md:text-base leading-snug text-[#0f1111] hover:text-[#c7511f]">
                    {product.name}
                </Link>
                <Stars product={product} />
                <div className="flex flex-wrap items-baseline gap-x-2">
                    <Price value={finalPrice(before, style.discount)} />
                    {style.discount > 0 && (
                        <span className="text-xs text-gray-600">
                            List: <span className="line-through">${before.toFixed(2)}</span>
                        </span>
                    )}
                </div>
                {style.discount > 0 && (
                    <span className="self-start rounded-sm bg-[#cc0c39] px-1.5 py-0.5 text-xs font-semibold text-white">{Math.round(style.discount)}% off</span>
                )}
                {!Number(product.shipping) && <span className="text-xs text-gray-700">FREE delivery</span>}
                {photoStyles.length > 1 && (
                    <div className="mt-auto flex items-center gap-1.5 pt-1">
                        {photoStyles.slice(0, MAX_SWATCHES).map(({ i, ...p }: any) => (
                            <button
                                key={i}
                                type="button"
                                aria-label={`Show ${p.color?.name || `colour ${i + 1}`}`}
                                title={p.color?.name}
                                onMouseEnter={() => setActive(i)}
                                onClick={() => setActive(i)}
                                className={`relative h-7 w-7 overflow-hidden rounded-full border ${i === active ? "border-[#007185] ring-1 ring-[#007185]" : "border-gray-300"}`}
                            >
                                <Image unoptimized fill src={imageAt(p.color.image, 80)} alt="" className="bg-white object-contain" />
                            </button>
                        ))}
                        {extra > 0 && <Link href={href} className="text-xs text-[#007185] hover:underline">+{extra}</Link>}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProductCard;
