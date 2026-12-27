import GridCategory from "./GridCategory";

const CategoriesProduct = ({ groups }: any) => (
    <div className="relative z-10 grid gap-5 bg-gradient-to-t from-gray-100 to-transparent p-4 sm:-mt-32 sm:grid-cols-2 md:-mt-48 lg:-mt-80 xl:grid-cols-4">
        {groups.slice(0, 4).map((group: any) => (
            <GridCategory key={group.category._id} {...group} />
        ))}
    </div>
);

export default CategoriesProduct;
