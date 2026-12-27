import { addRecent } from "@/utils/recentlyViewed";

test("puts the newest product first without repeats", () => {
    const list = addRecent([{ slug: "a" }, { slug: "b" }], { slug: "b" });
    expect(list.map((p) => p.slug)).toEqual(["b", "a"]);
});

test("keeps at most 12 products", () => {
    const full = Array.from({ length: 12 }, (_, i) => ({ slug: `p${i}` }));
    expect(addRecent(full, { slug: "new" })).toHaveLength(12);
});
