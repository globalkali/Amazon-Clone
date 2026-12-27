import { LockClosedIcon, MapPinIcon } from "@heroicons/react/24/outline";
import Link from "next/link";
import Price from "@/components/ui/Price";
import { finalPrice } from "@/utils/price";

const MAX_QTY = 10;

const BuyBox = ({ product, stock, prices, qty, setQty, buy, busy, message, addToWishlist }: any) => {
    const shipping = Number(product.shipping) || 0;
    const soldOut = stock < 1;
    const row = "grid grid-cols-[80px_1fr] gap-2";

    return (
        <aside className="h-fit rounded-lg border border-gray-300 p-4 text-sm text-[#0f1111] lg:sticky lg:top-4">
            {prices.high > prices.low && <span className="mr-1 text-sm">From</span>}
            <Price value={finalPrice(prices.low, product.discount)} className="text-[28px]" />
            <p className="mt-3">
                {shipping ? `$${shipping.toFixed(2)} delivery ` : "FREE delivery "}
                <b>{product.deliveryDate}</b>
            </p>
            <Link href="/profile/address?tab=0&q=addresses" className="mt-2 flex items-center text-[#007185] hover:text-[#c7511f] hover:underline">
                <MapPinIcon className="mr-1 h-4 w-4" /> Choose your address
            </Link>
            <p className={`my-3 text-lg ${soldOut ? "text-[#b12704]" : "text-[#007600]"}`}>
                {soldOut ? "Currently unavailable" : stock <= 10 ? `Only ${stock} left in stock` : "In Stock"}
            </p>

            {!soldOut && (
                <>
                    <label className="mb-3 flex items-center rounded-lg border border-gray-300 bg-[#f0f2f2] px-3 py-1.5 shadow-sm">
                        Quantity:
                        <select value={qty} onChange={(e) => setQty(Number(e.target.value))} className="ml-2 flex-1 cursor-pointer bg-transparent outline-none">
                            {Array.from({ length: Math.min(MAX_QTY, stock) }, (_, i) => (
                                <option key={i} value={i + 1}>{i + 1}</option>
                            ))}
                        </select>
                    </label>
                    <button type="button" disabled={busy} onClick={() => buy(false)} className="mb-2 w-full rounded-full bg-[#ffd814] py-2 hover:bg-[#f7ca00] disabled:opacity-60">
                        Add to cart
                    </button>
                    <button type="button" disabled={busy} onClick={() => buy(true)} className="w-full rounded-full bg-[#ffa41c] py-2 hover:bg-[#fa8900] disabled:opacity-60">
                        Buy Now
                    </button>
                </>
            )}
            <div role="status">
                {message && (
                    <p className={`mt-3 ${message.ok ? "text-[#007600]" : "text-[#b12704]"}`}>
                        {message.text} {message.ok && <Link href="/cart" className="text-[#007185] hover:underline">View cart</Link>}
                    </p>
                )}
            </div>

            <div className="mt-4 space-y-1 text-xs">
                <p className={row}><span className="text-[#565959]">Returns</span><span>{product.refundPolicy || "30 days"}</span></p>
                <p className={row}>
                    <span className="text-[#565959]">Payment</span>
                    <span className="flex items-center text-[#007185]"><LockClosedIcon className="mr-1 h-3.5 w-3.5" /> Secure transaction</span>
                </p>
            </div>
            <hr className="my-4" />
            <button type="button" onClick={addToWishlist} className="w-full rounded-lg border border-gray-400 py-1.5 shadow-sm hover:bg-gray-50">
                Add to wishlist
            </button>
        </aside>
    );
};

export default BuyBox;
