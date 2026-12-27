import { Rating } from "@mui/material";
import { ratingOf } from "@/utils/productView";

const Stars = ({ product, full = false }: { product: any; full?: boolean }) => {
    const rating = ratingOf(product);
    if (!rating) return <span className="text-sm text-gray-600">No reviews yet</span>;
    const count = rating.count.toLocaleString("en-US");
    return (
        <span className="flex flex-wrap items-center gap-x-1 text-sm">
            {full && <span>{Number(rating.value).toFixed(1)}</span>}
            <Rating value={Number(rating.value)} precision={0.1} readOnly size="small" sx={{ color: "#ffa41c" }} />
            <span className="text-[#007185]" title={rating.onAmazon ? "Rating on Amazon.com" : "Reviews on this site"}>
                {full ? `${count} ${rating.onAmazon ? "ratings on Amazon" : rating.count === 1 ? "review" : "reviews"}` : count}
            </span>
        </span>
    );
};

export default Stars;
