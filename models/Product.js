import mongoose from "mongoose";
const { ObjectId } = mongoose.Schema;

const reviewSchema = new mongoose.Schema({
    reviewBy: {
        type: ObjectId,
        ref: "User",
        required: true,
    },
    rating: {
        type: Number,
        required: true,
        default: 0,
    },
    review: {
        type: String,
        required: true
    },
    size: {
        type: String,
    },
    style: {
        name: String,
        color: String,
        image: String,
    },
    fit: {
        type: String,
    },
    images: [],
    likes: [],
}, { timestamps: true });

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
        },
        description: {
            type: String,
            required: true,
        },
        brand: {
            type: String,
        },
        slug: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
        },
        category: {
            type: ObjectId,
            required: true,
            ref: "Category",
        },
        subCategories: [
            {
                type: ObjectId,
                ref: "subCategory",
            },
        ],
        details: [
            {
                name: String,
                value: String,
            },
        ],
        features: [String],
        // Where an imported product came from, and its rating there.
        source: {
            asin: String,
            url: String,
            rating: Number,
            ratingCount: Number,
        },
        questions: [
            {
                question: String,
                answer: String,
            },
        ],
        reviews: [reviewSchema],
        refundPolicy: {
            type: String,
            default: "30 days",
        },
        rating: {
            type: Number,
            required: true,
            default: 0,
        },
        numberReviews: {
            type: Number,
            required: true,
            default: 0,
        },
        shipping: {
            type: Number,
            required: true,
            default: 0,
        },
        subProducts: [
            {
                sku: {
                    type: String,
                },
                images: [],
                description_images: [],
                color: {
                    name: {
                        type: String,
                    },
                    color: {
                        type: String,
                    },
                    image: {
                        type: String,
                    },
                },
                sizes: [
                    {
                        size: String,
                        qty: Number,
                        price: Number,
                    },
                ],
                discount: {
                    type: Number,
                    default: 0,
                },
                sold: {
                    type: Number,
                    default: 0,
                },
            },
        ],
    },
    {
        timestamps: true,
    }
);

const Product =
    mongoose.models.Product || mongoose.model("Product", productSchema);

export default Product;
