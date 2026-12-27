import Image from "next/image";
import Link from "next/link";
import { ArrowTopRightOnSquareIcon } from "@heroicons/react/24/outline";
import amazonLogo from "../../../public/assets/images/amazon-logo.png";
import Sidebar from "../sidebar/Sidebar";

const Layout = ({ children }: any) => {
    return (
        <div className="min-h-screen bg-gray-100 flex flex-col">
            <header className="bg-amazon-blue_dark text-white flex items-center justify-between px-5 h-14 shrink-0">
                <Link href="/admin/dashboard" className="flex items-center gap-3">
                    <Image src={amazonLogo} alt="amazon-logo" className="w-24 object-contain" />
                    <span className="hidden sm:inline text-sm text-gray-300 border-l border-gray-600 pl-3">Admin Console</span>
                </Link>
                <Link href="/" className="flex items-center gap-1.5 text-sm text-gray-300 hover:text-white">
                    View store
                    <ArrowTopRightOnSquareIcon className="w-4 h-4" />
                </Link>
            </header>
            <div className="flex flex-1">
                <Sidebar />
                <main className="flex-1 min-w-0 p-6 lg:p-8">
                    <div className="max-w-7xl mx-auto">{children}</div>
                </main>
            </div>
        </div>
    );
};

export default Layout;
