import { MinusIcon, PlusIcon } from "@heroicons/react/24/solid";
import { useState } from "react";
import Image from "next/image";

// Brands with a logo in public/assets/images; the rest show their name.
const logos = ["adidas", "asics", "fendi", "fila", "hoka", "ikea", "nike", "puma", "rolex", "zara", "zella"];

const BrandsFilter = ({ brands, brandHandler, replaceQuery }: any) => {
    const [show, setShow] = useState(true);
    return (
        <div className="w-full">
            <h3
                onClick={() => setShow((prev: any) => !prev)}
                className={`cursor-pointer my-4 flex items-center justify-between font-semibold `}
            >
                Brands
                <span>
                    {show ? (
                        <MinusIcon className="w-5 h-5" />
                    ) : (
                        <PlusIcon className="w-5 h-5" />
                    )}
                </span>
            </h3>
            {show && (
                <div className="grid grid-cols-2 gap-3">
                    {brands.map((brand: any, i: any) => {
                        const check = replaceQuery("brand", brand);
                        return (
                            <button
                                key={i}
                                onClick={() => brandHandler(check.result)}
                                className={`${
                                    check.active ? "border-slate-500" : ""
                                } flex items-center justify-center rounded border bg-white py-1 hover:border-slate-500`}
                            >
                                {logos.includes(brand.toLowerCase()) ? (
                                    <Image
                                        src={`/assets/images/${brand.toLowerCase()}.png`}
                                        width={50}
                                        height={50}
                                        alt={brand.toLowerCase()}
                                    />
                                ) : (
                                    <span className="text-sm p-2">{brand}</span>
                                )}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default BrandsFilter;
