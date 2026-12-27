import Image from "next/image";
import { useState } from "react";
import { imageAt } from "@/utils/productView";

const MainSwiper = ({ images, activeImg, name }: any) => {
    const [active, setActive] = useState(0);

    return (
        <div className="flex flex-col-reverse gap-3 md:flex-row lg:sticky lg:top-4 lg:self-start">
            <div className="flex gap-2 overflow-x-auto p-1 md:flex-col md:overflow-visible">
                {images.map((img: any, i: number) => (
                    <button
                        key={img.url}
                        type="button"
                        aria-label={`Show photo ${i + 1}`}
                        className={`relative h-12 w-12 shrink-0 overflow-hidden rounded border bg-white ${i === active ? "border-[#007185] ring-2 ring-[#c8f3fa]" : "border-gray-400"}`}
                        onMouseEnter={() => setActive(i)}
                        onClick={() => setActive(i)}
                    >
                        <Image unoptimized fill src={imageAt(img.url, 100)} alt="" className="object-contain p-0.5" />
                    </button>
                ))}
            </div>
            <div className="relative aspect-square min-w-0 flex-1 md:max-h-[640px]">
                <Image unoptimized fill priority src={imageAt(activeImg || images[active]?.url, 1000)} alt={name} className="object-contain" />
            </div>
        </div>
    );
};

export default MainSwiper;
