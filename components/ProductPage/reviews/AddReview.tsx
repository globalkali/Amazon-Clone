import { useAppDispatch } from "@/redux/hooks";
import { showDialog } from "@/redux/slices/DialogSlice";
import { uploadImages } from "@/request/upload";
import dataURItoBlob from "@/utils/dataURItoBlob";
import { Rating } from "@mui/material";
import axios from "axios";
import { useState } from "react";
import ImagesReview from "./Images";
import Select from "./Select";

let fits = ["Small", "True to size", "Large"];

const AddReview = ({ product, setReviews }: any) => {
    const dispatch = useAppDispatch();
    const [loading, setLoading] = useState(false);
    // With one size or colour there is nothing to ask, and fit only matters when there are sizes.
    const manySizes = product.allSizes.length > 1;
    const manyStyles = product.colors.length > 1;
    const firstSize = manySizes ? "" : product.allSizes[0]?.size || "";
    const firstStyle = manyStyles ? "" : product.colors[0];
    const [size, setSize] = useState(firstSize);
    const [style, setStyle] = useState<any>(firstStyle);
    const [fit, setFit] = useState("");
    const [review, setReview] = useState("");
    const [rating, setRating] = useState(0);
    const [images, setImages] = useState([]);
    let uploaded_images: any = [];

    const handleSubmit = async () => {
        setLoading(true);
        let msgs = [];
        if (manySizes && !size) {
            msgs.push({
                msg: "Please select a size!",
                type: "error",
            });
        }
        if (manyStyles && !style) {
            msgs.push({
                msg: "Please select a style!",
                type: "error",
            });
        }
        if (manySizes && !fit) {
            msgs.push({
                msg: "Please select a Fit!",
                type: "error",
            });
        }
        if (rating < 0.4) {
            msgs.push({
                msg: "Please select a rating!",
                type: "error",
            });
        }
        if (!review) {
            msgs.push({
                msg: "Please add a review!",
                type: "error",
            });
        }
        if (msgs.length > 0) {
            dispatch(
                showDialog({
                    header: "Review not saved",
                    msgs,
                })
            );
            setLoading(false);
            return;
        }
        try {
        if (images.length > 0) {
            let temp: any = [];
            if (images.length > 0) {
                temp = images.map((img: any) => dataURItoBlob(img));
            }
            const path: any = "review images";
            let formData = new FormData();
            formData.append("path", path);
            temp.forEach((img: any) => {
                formData.append("file", img);
            });
            uploaded_images = await uploadImages(formData);
        }
            const { data } = await axios.put(
                `/api/product/${product._id}/review`,
                {
                    size,
                    style,
                    fit,
                    rating,
                    review,
                    images: uploaded_images,
                }
            );
            setReviews(data.reviews);
            dispatch(
                showDialog({
                    header: "Thank you",
                    msgs: [{
                        msg: "Your review has been saved.",
                        type: "success",
                    }],
                })
            );
            setSize(firstSize);
            setStyle(firstStyle);
            setFit("");
            setRating(0);
            setImages([]);
            setReview("");
            setLoading(false);
        } catch (error: any) {
            setLoading(false);
            dispatch(
                showDialog({
                    header: "Review not saved",
                    msgs: [{ msg: error.response?.data?.message || "Your review could not be saved.", type: "error" }],
                })
            );
        }
    };

    return (
        <div className="flex flex-col">
            <div className="flex flex-wrap max-md:space-y-4 mt-2">
                {manySizes && <Select
                    property={size}
                    text="size"
                    data={product.allSizes.filter(
                        (item: any) => item.size !== size
                    )}
                    handleChange={setSize}
                />}
                {manyStyles && <Select
                    property={style}
                    text="style"
                    data={product.colors.filter((item: any) => item !== style)}
                    handleChange={setStyle}
                />}
                {manySizes && <Select
                    property={fit}
                    text="fit"
                    data={fits.filter((item: any) => item !== fit)}
                    handleChange={setFit}
                />}
            </div>
            <ImagesReview images={images} setImages={setImages} />
            <textarea
                className="mt-4 p-3 w-full rounded-md bg-white h-[200px] border border-slate-200 outline-none resize-none"
                name="review"
                value={review}
                onChange={(e) => setReview(e.target.value)}
                placeholder="Write your review here..."
            ></textarea>
            <div className="flex flex-col md:flex-row items-center md:space-x-10">
                <Rating
                    className="mt-4"
                    name="half-rating-read"
                    defaultValue={0}
                    value={rating}
                    precision={0.5}
                    onChange={(e: any) => setRating(Number(e.target.value))}
                    style={{ color: "#FACF19", fontSize: "2rem" }}
                />
                <button
                    disabled={loading}
                    onClick={() => handleSubmit()}
                    className={`mt-4 w-full rounded-full bg-[#ffd814] py-2 text-sm hover:bg-[#f7ca00] ${loading ? 'cursor-not-allowed opacity-60' : ''}`}
                >
                     {loading ? 'Saving...' : 'Submit review'}
                </button>
            </div>
        </div>
    );
};

export default AddReview;
