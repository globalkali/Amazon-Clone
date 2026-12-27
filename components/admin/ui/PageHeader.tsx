import { ReactNode } from "react";

type Props = { title: string; description?: string; actions?: ReactNode };

const PageHeader = ({ title, description, actions }: Props) => (
    <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
        <div>
            <h1 className="text-2xl font-semibold text-amazon-blue_dark">{title}</h1>
            {description && <p className="text-sm text-gray-500 mt-1">{description}</p>}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
);

export default PageHeader;
