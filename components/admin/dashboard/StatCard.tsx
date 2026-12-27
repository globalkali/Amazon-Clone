import { ComponentType } from "react";

type Props = { label: string; value: string | number; hint?: string; Icon: ComponentType<{ className?: string }> };

const StatCard = ({ label, value, hint, Icon }: Props) => (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-5 flex items-start justify-between">
        <div>
            <p className="text-sm text-gray-500">{label}</p>
            <p className="text-2xl font-semibold mt-1 text-amazon-blue_dark tabular-nums">{value}</p>
            {hint && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
        </div>
        <span className="rounded-md bg-amber-50 p-2 text-amber-600">
            <Icon className="w-6 h-6" />
        </span>
    </div>
);

export default StatCard;
