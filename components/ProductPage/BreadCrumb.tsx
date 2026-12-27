import { ChevronRightIcon } from "@heroicons/react/24/outline";
import Link from "next/link";

const BreadCrumb = ({ category, subCategories }: any) => (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center py-3 text-xs text-[#565959]">
        <Link className="hover:underline" href="/">Home</Link>
        {category && (
            <>
                <ChevronRightIcon className="mx-1 h-3" />
                <Link className="capitalize hover:underline" href={`/browse?category=${category._id}`}>{category.name}</Link>
            </>
        )}
        {subCategories?.[0] && (
            <>
                <ChevronRightIcon className="mx-1 h-3" />
                <span>{subCategories[0].name}</span>
            </>
        )}
    </nav>
);

export default BreadCrumb;
