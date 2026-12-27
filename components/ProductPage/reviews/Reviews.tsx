import { Pagination, Rating } from "@mui/material";
import { signIn, useSession } from "next-auth/react";
import { useState } from "react";
import { ratingOf, sortReviews, starShares } from "@/utils/productView";
import AddReview from "./AddReview";
import ReviewCard from "./ReviewCard";

const PER_PAGE = 5;

const Reviews = ({ product }: any) => {
    const { data: session } = useSession();
    const [reviews, setReviews] = useState<any[]>(product.reviews);
    const [writing, setWriting] = useState(false);
    const [star, setStar] = useState(0);
    const [order, setOrder] = useState("newest");
    const [page, setPage] = useState(1);

    const average = reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;
    const amazon = ratingOf({ numberReviews: 0, source: product.source });
    const shares = starShares(reviews);
    const shown = sortReviews(reviews.filter((r) => !star || Math.max(1, Math.floor(r.rating)) === star), order);
    const pages = Math.ceil(shown.length / PER_PAGE);

    const onSaved = (saved: any[]) => {
        setReviews(saved);
        setWriting(false);
        setStar(0);
        setPage(1);
    };

    return (
        <section id="reviews" className="grid gap-10 text-[#0f1111] md:grid-cols-[280px_1fr]">
            <div>
                <h2 className="text-2xl font-bold">Customer reviews</h2>
                {reviews.length > 0 ? (
                    <>
                        <div className="mt-2 flex items-center gap-2">
                            <Rating value={average} precision={0.1} readOnly sx={{ color: "#ffa41c" }} />
                            <span className="text-lg">{average.toFixed(1)} out of 5</span>
                        </div>
                        <p className="mt-1 text-sm text-[#565959]">{reviews.length} {reviews.length === 1 ? "review" : "reviews"} on this site</p>
                        <div className="mt-4 space-y-3">
                            {shares.map((s) => (
                                <button
                                    key={s.star}
                                    type="button"
                                    aria-pressed={star === s.star}
                                    onClick={() => { setStar(star === s.star ? 0 : s.star); setPage(1); }}
                                    className={`grid w-full grid-cols-[48px_1fr_40px] items-center gap-2 text-left text-sm text-[#007185] hover:text-[#c7511f] ${star === s.star ? "font-bold" : ""}`}
                                >
                                    {s.star} star
                                    <span className="h-5 overflow-hidden rounded border border-gray-400 bg-white">
                                        <span className="block h-full bg-[#ffa41c]" style={{ width: `${s.percent}%` }} />
                                    </span>
                                    <span className="text-right">{s.percent}%</span>
                                </button>
                            ))}
                        </div>
                    </>
                ) : (
                    <p className="mt-2 text-sm">No reviews on this site yet.</p>
                )}
                {amazon && <p className="mt-3 text-sm text-[#565959]">Rated {amazon.value} out of 5 on Amazon from {amazon.count.toLocaleString("en-US")} ratings.</p>}
                <hr className="my-5" />
                <h3 className="text-lg font-bold">Review this product</h3>
                <p className="mb-3 mt-1 text-sm">Share your thoughts with other customers</p>
                <button type="button" onClick={() => (session ? setWriting(!writing) : signIn())} className="w-full rounded-full border border-gray-500 py-1.5 text-sm hover:bg-gray-50">
                    {session ? (writing ? "Close" : "Write a customer review") : "Sign in to write a review"}
                </button>
            </div>

            <div className="min-w-0">
                {writing && session && <div className="mb-6 rounded-lg border border-gray-300 p-4"><AddReview product={product} setReviews={onSaved} /></div>}
                {reviews.length > 0 && (
                    <>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <h3 className="text-lg font-bold">{star ? `${star} star reviews` : "All reviews"}</h3>
                            <select aria-label="Sort reviews" value={order} onChange={(e) => setOrder(e.target.value)} className="rounded-lg border border-gray-300 bg-[#f0f2f2] px-2 py-1 text-sm shadow-sm">
                                <option value="newest">Most recent</option>
                                <option value="highest">Highest rated</option>
                                <option value="lowest">Lowest rated</option>
                            </select>
                        </div>
                        {star > 0 && <button type="button" onClick={() => setStar(0)} className="text-sm text-[#007185] hover:underline">Show all reviews</button>}
                        {shown.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((review) => <ReviewCard key={review._id} review={review} />)}
                        {shown.length === 0 && <p className="py-6 text-sm">No {star} star reviews.</p>}
                        {pages > 1 && <div className="mt-4 flex justify-end"><Pagination count={pages} page={page} shape="rounded" onChange={(_, p) => setPage(p)} /></div>}
                    </>
                )}
            </div>
        </section>
    );
};

export default Reviews;
