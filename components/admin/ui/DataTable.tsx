import { ReactNode } from "react";

type Props = { head: string[]; children: ReactNode; empty?: string; isEmpty?: boolean; rightAlign?: number[] };

// Shared table look for admin lists. Rows use the `td` class below.
export const td = "px-5 py-3 whitespace-nowrap";
export const tdRight = `${td} text-right tabular-nums`;

const DataTable = ({ head, children, empty = "Nothing to show.", isEmpty = false, rightAlign = [] }: Props) => (
    <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                    {head.map((h, i) => (
                        <th key={h || i} className={`px-5 py-3 font-medium ${rightAlign.includes(i) ? "text-right" : ""}`}>
                            {h}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-800">{children}</tbody>
        </table>
        {isEmpty && <p className="px-5 py-8 text-center text-sm text-gray-500">{empty}</p>}
    </div>
);

export default DataTable;
