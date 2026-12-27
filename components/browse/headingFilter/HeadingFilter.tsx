import {
    CheckIcon,
    ChevronDownIcon,
    StarIcon,
} from "@heroicons/react/24/solid";
import { useRouter, NextRouter } from "next/dist/client/router";
import { useState } from "react";

const HeadingFilter = ({
    priceHandler,
    multiPriceHandler,
    shippingHandler,
    replaceQuery,
    ratingHandler,
    sortHandler,
}: any) => {
    const router = useRouter();
    const [show, setShow] = useState(false);
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");

    const check = replaceQuery(
        "shipping",
        router.query.shipping == "0" ? false : "0"
    );
    const checkRating = replaceQuery("rating", "4");
    const sortQuery = router.query.sort || "Recomended";
    return (
        <div className="w-full flex flex-wrap items-center gap-x-5 gap-y-3 text-sm">
            <div>
                <span className="mr-2">Price:</span>
                <input
                    className="mx-1 w-20 rounded border py-1.5 px-2 outline-none"
                    type="number"
                    placeholder="min"
                    min="0"
                    onChange={(e) => {priceHandler(e.target.value, "min",500); setMinPrice(e.target.value) }}
                    value={minPrice || (router.query.price as any)?.split("_")[0]}
                />
                <input
                    className="mx-1 w-20 rounded border py-1.5 px-2 outline-none"
                    type="number"
                    placeholder="max"
                    min="0"
                    onChange={(e) => {priceHandler(e.target.value, "max",500); setMaxPrice(e.target.value)  }}
                    value={maxPrice || (router.query.price as any)?.split("_")[1] }
                />
            </div>

            <div className="flex flex-wrap gap-2">
                {priceRanges.map(({ label, min, max }) => (
                    <button
                        key={label}
                        type="button"
                        onClick={() => { setMinPrice(""); setMaxPrice(""); multiPriceHandler(min, max); }}
                        className={`rounded-full border px-3 py-1 text-xs hover:bg-gray-100 ${router.query.price === `${min}_${max}` ? "border-[#007185] bg-[#edfdff]" : "border-gray-400"}`}
                    >
                        {label}
                    </button>
                ))}
            </div>

            <div>
                <label
                    onClick={() => shippingHandler(check.result)}
                    htmlFor="shipping"
                    className="flex items-center cursor-pointer"
                >
                    <input
                        className="w-4 h-4 mr-1.5"
                        type="checkbox"
                        name="shipping"
                        id="shipping"
                        checked={router.query.shipping == "0"}
                    />
                    Free Shipping
                </label>
            </div>

            <div>
                <label
                    onClick={() => ratingHandler(checkRating.result)}
                    htmlFor="rating"
                    className="flex items-center cursor-pointer"
                >
                    <input
                        className="mr-1 h-4 w-4"
                        type="checkbox"
                        name="rating"
                        id="rating"
                        checked={router.query.rating == "4"}
                    />
                    <StarIcon className="h-5 w-5 fill-[#ffa41c]" />
                    <StarIcon className="h-5 w-5 fill-[#ffa41c]" />
                    <StarIcon className="h-5 w-5 fill-[#ffa41c]" />
                    <StarIcon className="h-5 w-5 fill-[#ffa41c]" />
                    <span className="ml-1">& up</span>
                </label>
            </div>

            <div
                className="dropdown_sortby ml-auto"
                onMouseOver={() => setShow(true)}
                onMouseLeave={() => setShow(false)}
            >
                <span>Sort by:</span>
                <button className="flex items-center ml-1">
                    {sortingOptions.find((x: any) => x.value == sortQuery)
                        ?.name || "Recommend"}{" "}
                    <ChevronDownIcon className="w-4 h-4 ml-2" />
                </button>
                {show && (
                    <ul>
                        {sortingOptions.map((option: any, i: any) => (
                            <li
                                key={i}
                                onClick={() => sortHandler(option.value)}
                                className={`flex justify-between ${
                                    sortQuery == option.value
                                        ? "font-semibold"
                                        : ""
                                }`}
                            >
                                <a>{option.name}</a>
                                {sortQuery == option.value ? (
                                    <CheckIcon className="w-5 h-5" />
                                ) : (
                                    ""
                                )}
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
};

export default HeadingFilter;

const priceRanges = [
    { label: "Under $15", min: "0", max: "15" },
    { label: "$15 to $50", min: "15", max: "50" },
    { label: "Over $50", min: "50", max: "" },
];

const sortingOptions = [
    {
        name: "Recommend",
        value: "",
    },
    {
        name: "Most Popular",
        value: "popular",
    },
    {
        name: "New Arrivals",
        value: "newest",
    },
    {
        name: "Top Selling",
        value: "topSelling",
    },
    {
        name: "Top Reviewed",
        value: "topReviewed",
    },
    {
        name: "Price (Low to High)",
        value: "priceLowToHight",
    },
    {
        name: "Price (High to Low)",
        value: "priceHighToLow",
    },
];
