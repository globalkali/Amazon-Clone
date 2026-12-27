import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
import { formatCurrency } from "@/utils/format";
import { imageAt } from "@/utils/productView";

const WAIT_MS = 200; // wait for a pause in typing before asking the server

let categoriesRequest: Promise<any[]> | null = null;
const loadCategories = () =>
    (categoriesRequest ||= fetch("/api/search?categories=1")
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((data) => data.categories)
        .catch(() => {
            categoriesRequest = null; // try again on the next page
            return [];
        }));

const first = (value: any) => (Array.isArray(value) ? value[0] : value) || "";

const Search = () => {
    const router = useRouter();
    const box = useRef<HTMLDivElement>(null);
    const [text, setText] = useState("");
    const [category, setCategory] = useState("");
    const [categories, setCategories] = useState<any[]>([]);
    const [result, setResult] = useState<any>(null);
    const [open, setOpen] = useState(false);

    useEffect(() => {
        let alive = true;
        loadCategories().then((list) => alive && setCategories(list));
        return () => {
            alive = false;
        };
    }, []);

    // The box always shows the search being viewed.
    useEffect(() => {
        setText(first(router.query.search));
        setCategory(first(router.query.category));
        setOpen(false);
    }, [router.asPath]);

    useEffect(() => {
        const q = text.trim();
        setResult(null);
        if (!open || q.length < 2) return;
        const request = new AbortController();
        const timer = setTimeout(() => {
            fetch(`/api/search?${new URLSearchParams({ q, category })}`, { signal: request.signal })
                .then((r) => (r.ok ? r.json() : null))
                .then(setResult)
                .catch(() => {}); // a newer search replaced this one
        }, WAIT_MS);
        return () => {
            clearTimeout(timer);
            request.abort();
        };
    }, [text, category, open]);

    useEffect(() => {
        const close = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
        document.addEventListener("mousedown", close);
        return () => document.removeEventListener("mousedown", close);
    }, []);

    const search = (e: any) => {
        e.preventDefault();
        setOpen(false);
        const query = new URLSearchParams();
        if (text.trim()) query.set("search", text.trim());
        if (category) query.set("category", category);
        router.push(`/browse${query.toString() ? `?${query}` : ""}`);
    };

    return (
        <div ref={box} className="relative flex-grow max-md:mx-4 max-md:mb-2" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
            <form onSubmit={search} role="search" className="bg-amazon-orange flex flex-grow items-center rounded-md">
                <select
                    aria-label="Search in"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="hidden md:inline h-11 max-w-[130px] rounded-l text-gray-700 px-2 text-sm bg-gray-100 border-r border-gray-300 cursor-pointer outline-none"
                >
                    <option value="">All</option>
                    {categories.map((c) => (
                        <option key={c._id} value={c._id}>{c.name[0].toUpperCase() + c.name.slice(1)}</option>
                    ))}
                </select>
                <input
                    type="text"
                    aria-label="Search products"
                    autoComplete="off"
                    className="outline-none w-full h-11 text-black pl-3 max-md:rounded-l"
                    placeholder="Search Amazon"
                    value={text}
                    onFocus={() => setOpen(true)}
                    onChange={(e) => {
                        setText(e.target.value);
                        setOpen(true);
                    }}
                />
                <button type="submit" aria-label="Search">
                    <MagnifyingGlassIcon className="text-amazon-blue_dark h-8 w-8 my-1 mx-2" />
                </button>
            </form>

            {open && result && (
                <div className="absolute left-0 right-0 top-full z-30 mt-1 overflow-hidden rounded-md border border-gray-300 bg-white text-[#0f1111] shadow-lg">
                    {!result.exact && (
                        <p className="border-b bg-gray-50 px-4 py-2 text-xs text-[#565959]">
                            {result.found ? "No exact match. Related products:" : `Nothing found for "${text.trim()}". Popular products:`}
                        </p>
                    )}
                    <ul>
                        {result.products.map((p: any) => (
                            <li key={p.slug}>
                                <Link href={`/product/${p.slug}`} onClick={() => setOpen(false)} className="flex items-center gap-3 px-4 py-2 hover:bg-gray-100 focus:bg-gray-100">
                                    <Image unoptimized src={imageAt(p.image, 100)} width={40} height={40} alt="" className="h-10 w-10 shrink-0 object-contain" />
                                    <span className="min-w-0 flex-1 truncate text-sm">{p.name}</span>
                                    <span className="text-sm font-semibold">{formatCurrency(p.price)}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                    {result.found && (
                        <button type="button" onClick={search} className="w-full border-t px-4 py-2 text-left text-sm text-[#007185] hover:bg-gray-100">
                            See all results for &quot;{text.trim()}&quot;
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};

export default Search;
