import { ReactNode } from "react";

// Inline success or error message shown after an admin action.
const Notice = ({ ok, children }: { ok: boolean; children: ReactNode }) => (
    <div
        role="status"
        className={`mb-4 rounded-md border px-4 py-2 text-sm ${ok ? "border-green-200 bg-green-50 text-green-800" : "border-red-200 bg-red-50 text-red-800"}`}
    >
        {children}
    </div>
);

export default Notice;
