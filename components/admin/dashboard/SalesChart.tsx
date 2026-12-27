import Card from "../ui/Card";
import { formatCurrency } from "../../../utils/format";

type Day = { date: string; total: number };

const weekday = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "UTC" });

const SalesChart = ({ days }: { days: Day[] }) => {
    const max = Math.max(...days.map((d) => d.total), 0);
    const week = days.reduce((sum, d) => sum + d.total, 0);
    return (
        <Card title="Sales, last 7 days" actions={<span className="text-sm font-medium text-gray-600 tabular-nums">{formatCurrency(week)}</span>}>
            <div className="flex items-end gap-3 h-48">
                {days.map((d) => (
                    <div key={d.date} className="flex-1 flex flex-col items-center justify-end h-full group">
                        <span className="text-[11px] text-gray-500 mb-1 tabular-nums">{d.total ? formatCurrency(d.total) : ""}</span>
                        <div
                            className="w-full max-w-[56px] rounded-t bg-amazon-orange group-hover:bg-amber-400 transition-colors"
                            style={{ height: max ? `${Math.max((d.total / max) * 100, 1)}%` : "1%" }}
                            title={`${d.date}: ${formatCurrency(d.total)}`}
                        />
                        <span className="text-xs text-gray-500 mt-2">{weekday.format(new Date(d.date))}</span>
                    </div>
                ))}
            </div>
        </Card>
    );
};

export default SalesChart;
