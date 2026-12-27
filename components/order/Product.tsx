import Image from "next/image";
import { formatCurrency } from "@/utils/format";

const Product = ({ product }: any) => {
    return (
        <div className="mt-2 grid grid-cols-[100px_1fr] gap-x-4  border-b p-2 pb-4  ">
            <div className="flex flex-col-reverse md:flex-row md:items-center">
                <Image
                    src={product.image}
                    width={100}
                    height={100}
                    className="h-[100px] w-[100px] object-contain rounded-md outline outline-1 outline-offset-2 outline-slate-300"
                    alt={product.name}
                />
            </div>
            <div className="min-w-0">
                <p className="text-sm font-semibold">{product.name}</p>
                <div className="my-2 w-fit  flex items-center space-x-3 px-3 py-2 bg-slate-100 rounded-full">
                    <div className="relative w-10 h-10">
                        <Image
                            src={product.color.image}
                            fill
                            className="bg-white object-contain rounded-full outline outline-1 outline-offset-2 outline-slate-400"
                            alt={product.name}
                        />
                    </div>
                    <span>{product.size}</span>
                </div>
                <div className="flex md:flex-row">
                    <span className="font-semibold ">
                        {formatCurrency(product.price)}
                    </span>
                    <span className="mx-2">x</span>
                    <span className="font-semibold ">
                        {product.qty}
                    </span>
                </div>
                <div className="flex justify-end md:flex-row">
                    <span className="font-bold ">
                        {formatCurrency(product.price * product.qty)}
                    </span>
                </div>
            </div>
        </div>
    );
};

export default Product;
