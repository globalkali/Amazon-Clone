import axios from "axios";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import DialogModal from "@/components/dialogModal";
import ProductRow from "@/components/ProductRow";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { showDialog } from "@/redux/slices/DialogSlice";
import { addToCart, updateCart } from "../../redux/slices/CartSlice";
import BreadCrumb from "./BreadCrumb";
import BuyBox from "./BuyBox";
import Infos from "./Infos";
import MainSwiper from "./MainSwiper";
import Reviews from "./reviews/Reviews";

const ProductPage = ({ product, related }: any) => {
    const router = useRouter();
    const dispatch = useAppDispatch();
    const { data: session } = useSession();
    const { cartItems: cart } = useAppSelector((state: any) => state.cart);
    const [activeImg, setActiveImg] = useState("");
    const [qty, setQty] = useState(1);
    const [busy, setBusy] = useState(false);
    const [sizeError, setSizeError] = useState(false);
    const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

    // A product with one size needs no choice.
    const wanted = Number(router.query.size);
    const sizeIndex = product.sizes.length === 1 ? 0 : router.query.size !== undefined && product.sizes[wanted] ? wanted : null;
    const all = product.sizes.map((s: any) => Number(s.price));
    const prices = sizeIndex === null ? { low: Math.min(...all), high: Math.max(...all) } : { low: all[sizeIndex], high: all[sizeIndex] };
    const stock = sizeIndex === null ? Math.max(...product.sizes.map((s: any) => Number(s.qty))) : Number(product.sizes[sizeIndex].qty);

    useEffect(() => {
        setMessage(null);
        setSizeError(false);
        setQty(1);
    }, [product._id, product.style, sizeIndex]);

    const go = (query: string) => router.replace(`/product/${product.slug}?${query}`, undefined, { scroll: false });
    const chooseStyle = (i: number) => {
        setActiveImg("");
        // Keep the chosen size when the new colour has it too.
        const same = sizeIndex === null ? -1 : product.subProducts[i].sizes.findIndex((s: any) => s.size === product.sizes[sizeIndex].size);
        go(`style=${i}${same >= 0 ? `&size=${same}` : ""}`);
    };

    const buy = async (now: boolean) => {
        if (sizeIndex === null) {
            setSizeError(true);
            setMessage({ ok: false, text: "Please select a size first." });
            return;
        }
        setBusy(true);
        setMessage(null);
        try {
            const { data } = await axios.get(`/api/product/${product._id}?style=${product.style}&size=${sizeIndex}`);
            if (qty > data.quantity) {
                setMessage({ ok: false, text: data.quantity < 1 ? "This product is out of stock." : `Only ${data.quantity} left in stock.` });
                return;
            }
            const _uid = `${product._id}_${product.style}_${sizeIndex}`;
            const inCart = cart.some((p: any) => p._uid === _uid);
            dispatch(inCart ? updateCart(cart.map((p: any) => (p._uid === _uid ? { ...p, qty } : p))) : addToCart({ ...data, qty, _uid }));
            if (now) await router.push("/cart");
            else setMessage({ ok: true, text: inCart ? "Cart updated." : "Added to cart." });
        } catch {
            setMessage({ ok: false, text: "Could not add this to your cart. Please try again." });
        } finally {
            setBusy(false);
        }
    };

    const addToWishlist = async () => {
        if (!session) return signIn();
        try {
            const { data } = await axios.put("/api/user/wishlist", { product_id: product._id, style: product.style });
            dispatch(showDialog({ header: "Added to your wishlist", msgs: [{ msg: data.message, type: "success" }] }));
        } catch (error: any) {
            dispatch(showDialog({ header: "Wishlist", msgs: [{ msg: error.response?.data?.message || "Could not save this product.", type: "error" }] }));
        }
    };

    const buyBox = <BuyBox {...{ product, stock, prices, qty, setQty, buy, busy, message, addToWishlist }} />;

    return (
        <div className="mx-auto max-w-[1500px] px-4 pb-8">
            <DialogModal />
            <BreadCrumb category={product.category} subCategories={product.subCategories} />
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)_244px] lg:gap-8">
                <MainSwiper key={`${product._id}-${product.style}`} images={product.images} activeImg={activeImg} name={product.name} />
                <Infos
                    product={product}
                    sizeIndex={sizeIndex}
                    prices={prices}
                    chooseStyle={chooseStyle}
                    chooseSize={(i: number) => go(`style=${product.style}&size=${i}`)}
                    setActiveImg={setActiveImg}
                    sizeError={sizeError}
                >
                    {/* small screens: right under the sizes, not below all the details */}
                    <div className="mt-6 lg:hidden">{buyBox}</div>
                </Infos>
                <div className="max-lg:hidden">{buyBox}</div>
            </div>
            <hr className="my-8" />
            <div className="-mx-4">
                <ProductRow title="Related products" products={related} href={`/browse?category=${product.category?._id}`} />
            </div>
            <hr className="my-8" />
            <Reviews key={product._id} product={product} />
        </div>
    );
};

export default ProductPage;
