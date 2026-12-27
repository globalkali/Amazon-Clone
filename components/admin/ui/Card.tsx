import { ReactNode } from "react";

type Props = { title?: string; actions?: ReactNode; children: ReactNode; className?: string; padded?: boolean };

const Card = ({ title, actions, children, className = "", padded = true }: Props) => (
    <section className={`bg-white border border-gray-200 rounded-lg shadow-sm ${className}`}>
        {(title || actions) && (
            <header className="flex items-center justify-between px-5 py-3 border-b border-gray-200">
                {title && <h2 className="font-semibold text-amazon-blue_dark">{title}</h2>}
                {actions}
            </header>
        )}
        <div className={padded ? "p-5" : ""}>{children}</div>
    </section>
);

export default Card;
