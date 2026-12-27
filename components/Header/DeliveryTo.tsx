import { MapPinIcon } from "@heroicons/react/24/outline";
import Link from "next/link";

const DeliveryTo = () => {
    return (
        <Link href="/profile/address?tab=0&q=addresses" className="hidden md:flex items-center link">
            <MapPinIcon className="h-5 mt-3" />
            <div className="ml-1">
                <p className="text-xs text-slate-300">Deliver to</p>
                <p className="flex font-bold text-sm">Your address</p>
            </div>
        </Link>
    );
};

export default DeliveryTo;
