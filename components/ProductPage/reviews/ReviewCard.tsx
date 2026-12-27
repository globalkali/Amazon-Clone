import { Rating } from "@mui/material";
import Image from "next/image";
import { imageAt } from "@/utils/productView";

const ReviewCard = ({ review }: any) => {
    const { name, image } = review.reviewBy || { name: "Former customer", image: "" };
    const facts = [review.size && `Size: ${review.size}`, review.style?.name && review.style.name !== "Default" && `Color: ${review.style.name}`, review.fit && `Fit: ${review.fit}`].filter(Boolean);
    return (
        <article className="border-b py-4 text-sm text-[#0f1111]">
            <div className="flex items-center gap-2">
                <Image unoptimized src={image || "/assets/images/user-image-default.jpg"} width={32} height={32} alt="" className="h-8 w-8 rounded-full object-cover" />
                <span>{name}</span>
            </div>
            <Rating value={review.rating} precision={0.5} readOnly size="small" sx={{ color: "#ffa41c", marginTop: "6px" }} />
            {review.createdAt && (
                <p className="text-[#565959]">Reviewed on {new Date(review.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })}</p>
            )}
            {facts.length > 0 && <p className="text-xs text-[#565959]">{facts.join(" | ")}</p>}
            <p className="mt-2 whitespace-pre-line leading-5">{review.review}</p>
            {review.images?.length > 0 && (
                <div className="mt-3 flex gap-2">
                    {review.images.map((img: any, i: number) => (
                        <Image key={i} unoptimized src={imageAt(img.url, 200)} width={88} height={88} alt="Customer photo" className="h-[88px] w-[88px] rounded object-cover" />
                    ))}
                </div>
            )}
        </article>
    );
};

export default ReviewCard;
