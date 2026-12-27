import {
    Bars3Icon,
    MapPinIcon,
} from "@heroicons/react/24/outline";
import Link from "next/link";

const HeaderBottom = ({ handleOpenMenu }: any) => {
    return ( 
        <>
        <div className="bg-amazon-blue_dark md:bg-amazon-blue_light flex items-center py-2 px-4 md:space-x-4 text-white max-md:-mt-1 max-md:pb-4">
            <div
                onClick={handleOpenMenu}
                className="hidden md:flex items-center cursor-pointer mr-2 text-lg"
            >
                <Bars3Icon className="h-7 mr-1" />
                <span className="font-bold text-sm">All</span>
            </div>
            <div className="flex flex-grow max-md:overflow-x-scroll scrollbar-hide text-sm whitespace-nowrap ">
                <ul className="flex space-x-4">
                    <li><Link href="/browse">All Products</Link></li>
                    <li><Link href="/browse?sort=newest">New Arrivals</Link></li>
                    <li><Link href="/browse?sort=topSelling">Best Sellers</Link></li>
                    <li><Link href="/browse?sort=topReviewed">Top Rated</Link></li>
                    <li><Link href="/profile/orders?tab=1">Your Orders</Link></li>
                </ul>
            </div>
            <div className="hidden md:inline text-sm">
                <Link href="/browse?sort=priceLowToHight">Shop lowest prices</Link>
            </div>
        </div>

        <Link href="/profile/address?tab=0&q=addresses" className="flex md:hidden items-center p-2 bg-amazon-blue_light text-slate-200 max-md:-mt-1">
            <MapPinIcon className="h-6 mr-1" />
            <span className="text-sm">Choose your delivery address</span>
        </Link>
    </>
    );
}
 
export default HeaderBottom;