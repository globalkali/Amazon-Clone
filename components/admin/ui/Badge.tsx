const tones = {
    gray: "bg-gray-100 text-gray-700 ring-gray-200",
    blue: "bg-blue-50 text-blue-700 ring-blue-200",
    amber: "bg-amber-50 text-amber-800 ring-amber-200",
    green: "bg-green-50 text-green-700 ring-green-200",
    red: "bg-red-50 text-red-700 ring-red-200",
};

export type Tone = keyof typeof tones;

const Badge = ({ tone = "gray", children }: { tone?: Tone; children: React.ReactNode }) => (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${tones[tone]}`}>
        {children}
    </span>
);

export const orderStatusTone = (status: string): Tone =>
    (({
        "Not Processed": "gray",
        Processing: "blue",
        Dispatched: "amber",
        Completed: "green",
        Cancelled: "red",
    } as Record<string, Tone>)[status] || "gray");

export default Badge;
