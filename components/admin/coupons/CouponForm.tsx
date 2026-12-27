import { useState } from "react";

type Values = { coupon: string; discount: number | string; startDate: string; endDate: string };

type Props = {
    initial?: Values;
    submitLabel: string;
    onSubmit: (values: Values) => Promise<void>;
    onCancel?: () => void;
};

const empty: Values = { coupon: "", discount: "", startDate: "", endDate: "" };

const label = "flex flex-col gap-1 text-xs font-medium text-gray-600";
const input = "border border-gray-300 rounded-md bg-white px-3 py-1.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-amazon-orange";

const CouponForm = ({ initial = empty, submitLabel, onSubmit, onCancel }: Props) => {
    const [values, setValues] = useState<Values>(initial);

    const change = (key: keyof Values) => (e: any) => setValues({ ...values, [key]: e.target.value });

    const submit = async (e: any) => {
        e.preventDefault();
        await onSubmit({ ...values, discount: Number(values.discount) });
        if (initial === empty) setValues(empty);
    };

    return (
        <form onSubmit={submit} className="flex flex-wrap gap-4 items-end">
            <label className={label}>
                Code
                <input className={`${input} uppercase w-36`} placeholder="SAVE10" value={values.coupon} onChange={change("coupon")} required />
            </label>
            <label className={label}>
                Discount (%)
                <input className={`${input} w-28`} type="number" min={1} max={99} placeholder="10" value={values.discount} onChange={change("discount")} required />
            </label>
            <label className={label}>
                Start date
                <input className={input} type="date" value={values.startDate} onChange={change("startDate")} required />
            </label>
            <label className={label}>
                End date
                <input className={input} type="date" value={values.endDate} onChange={change("endDate")} required />
            </label>
            <button
                className="rounded-md border border-yellow-600 bg-amazon-orange px-4 py-1.5 text-sm font-medium text-amazon-blue_dark hover:bg-amber-400"
                type="submit"
            >
                {submitLabel}
            </button>
            {onCancel && (
                <button className="rounded-md border border-gray-300 bg-white px-4 py-1.5 text-sm text-gray-700 hover:bg-gray-50" type="button" onClick={onCancel}>
                    Cancel
                </button>
            )}
        </form>
    );
};

export default CouponForm;
