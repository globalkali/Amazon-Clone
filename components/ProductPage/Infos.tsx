import Image from "next/image";
import Link from "next/link";
import Price from "@/components/ui/Price";
import Stars from "@/components/ui/Stars";
import { finalPrice } from "@/utils/price";
import { imageAt } from "@/utils/productView";

const Infos = ({ product, sizeIndex, prices, chooseStyle, chooseSize, setActiveImg, sizeError, children }: any) => {
    const colorName = product.colors[product.style]?.name;
    const manyColors = product.colors.length > 1;
    const oneSize = product.sizes.length === 1;
    const { low, high } = prices;

    return (
        <div className="min-w-0 text-[#0f1111]">
            <h1 className="text-xl md:text-2xl leading-8">{product.name}</h1>
            {product.brand && (
                <Link href={`/browse?brand=${encodeURIComponent(product.brand)}`} className="text-sm text-[#007185] hover:text-[#c7511f] hover:underline">
                    Brand: {product.brand}
                </Link>
            )}
            <a href="#reviews" className="mt-1 block w-fit"><Stars product={product} full /></a>
            <hr className="my-3" />

            <div className="flex flex-wrap items-start gap-3">
                {product.discount > 0 && <span className="text-[28px] font-light leading-none text-[#cc0c39]">-{Math.round(product.discount)}%</span>}
                <Price value={finalPrice(low, product.discount)} className="text-[28px]" />
                {high > low && (
                    <>
                        <span className="text-xl leading-none">-</span>
                        <Price value={finalPrice(high, product.discount)} className="text-[28px]" />
                    </>
                )}
            </div>
            {product.discount > 0 && low === high && (
                <p className="mt-1 text-xs text-[#565959]">List Price: <span className="line-through">${Number(low).toFixed(2)}</span></p>
            )}

            {manyColors && (
                <div className="mt-5">
                    <p className="text-sm">Color: {colorName && <b>{colorName}</b>}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                        {product.colors.map((color: any, i: number) => (
                            <button
                                key={i}
                                type="button"
                                title={color.name}
                                aria-label={`Color ${color.name || i + 1}`}
                                aria-pressed={i === product.style}
                                onClick={() => chooseStyle(i)}
                                onMouseEnter={() => setActiveImg(product.subProducts[i].images[0]?.url || "")}
                                onMouseLeave={() => setActiveImg("")}
                                className={`relative h-14 w-14 overflow-hidden rounded-lg border bg-white ${i === product.style ? "border-[#007185] ring-2 ring-[#007185]" : "border-gray-400 hover:border-gray-700"}`}
                            >
                                <Image unoptimized fill src={imageAt(color.image || product.subProducts[i].images[0]?.url, 120)} alt="" className="bg-white object-contain p-0.5" />
                            </button>
                        ))}
                    </div>
                </div>
            )}

            <div className="mt-5">
                <p className="text-sm">Size: <b>{sizeIndex === null ? "Select" : product.sizes[sizeIndex].size}</b></p>
                {!oneSize && (
                    <div className={`mt-2 flex w-fit flex-wrap gap-2 rounded-lg ${sizeError ? "ring-2 ring-red-600 ring-offset-4" : ""}`}>
                        {product.sizes.map((size: any, i: number) => (
                            <button
                                key={i}
                                type="button"
                                disabled={Number(size.qty) < 1}
                                aria-pressed={i === sizeIndex}
                                onClick={() => chooseSize(i)}
                                className={`min-w-[44px] rounded-lg border px-3 py-1.5 text-sm disabled:cursor-not-allowed disabled:border-dashed disabled:text-gray-400 ${
                                    i === sizeIndex ? "border-[#007185] bg-[#edfdff] ring-1 ring-[#007185]" : "border-gray-500 bg-white hover:bg-gray-100"
                                }`}
                            >
                                {size.size}
                            </button>
                        ))}
                    </div>
                )}
                {sizeError && <p role="alert" className="mt-3 text-sm font-semibold text-red-700">Please select a size.</p>}
            </div>

            {children}

            {product.details.length > 0 && (
                <>
                    <hr className="my-5" />
                    <h2 className="mb-2 font-bold">Product details</h2>
                    <dl className="grid grid-cols-[minmax(110px,2fr)_3fr] gap-x-4 gap-y-1.5 text-sm">
                        {product.details.map((info: any, i: number) => (
                            <div key={i} className="contents">
                                <dt className="font-semibold">{info.name}</dt>
                                <dd>{info.value}</dd>
                            </div>
                        ))}
                    </dl>
                </>
            )}

            {(product.features?.length > 0 || (product.description && product.description !== product.name)) && (
                <>
                    <hr className="my-5" />
                    <h2 className="mb-2 font-bold">About this item</h2>
                    {product.features?.length > 0 ? (
                        <ul className="list-disc space-y-1.5 pl-5 text-sm leading-5">
                            {product.features.map((feature: string, i: number) => <li key={i}>{feature}</li>)}
                        </ul>
                    ) : (
                        <p className="text-sm leading-6">{product.description}</p>
                    )}
                </>
            )}

            {product.questions?.length > 0 && (
                <>
                    <hr className="my-5" />
                    <h2 className="mb-2 font-bold">Questions and answers</h2>
                    {product.questions.map((q: any, i: number) => (
                        <div key={i} className="mb-3 text-sm">
                            <p className="font-semibold">Q: {q.question}</p>
                            <p>A: {q.answer}</p>
                        </div>
                    ))}
                </>
            )}
        </div>
    );
};

export default Infos;
