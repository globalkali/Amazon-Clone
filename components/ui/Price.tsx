import { priceParts } from "@/utils/productView";

// Amazon-style price: small dollar sign and cents around a large whole number.
const Price = ({ value, className = "text-2xl" }: { value: number; className?: string }) => {
    const { whole, cents } = priceParts(value);
    return (
        <span className={`inline-flex items-start leading-none text-[#0f1111] ${className}`} aria-label={`$${whole}.${cents}`}>
            <span aria-hidden className="text-[0.5em] mt-[0.15em] mr-px">$</span>
            <span aria-hidden>{whole}</span>
            <span aria-hidden className="text-[0.5em] mt-[0.15em] ml-px">{cents}</span>
        </span>
    );
};

export default Price;
