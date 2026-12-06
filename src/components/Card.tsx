import type { ReactNode } from 'react';
export interface CardProps {
    title?: string;
    children: ReactNode;
    subtitle?: string;
    action?: ReactNode;
    className?: string;
}
export default function Card({ title, subtitle, children, action, className = '' }: CardProps) { return <section className={`card panel-card ${className}`}><div className="card-body">{(title || action) && <div className="d-flex justify-content-between align-items-start gap-3 mb-3"><div>{title && <h2 className="h6 fw-bold mb-1">{title}</h2>}{subtitle && <p className="text-muted small mb-0">{subtitle}</p>}</div>{action}</div>}{children}</div></section>; }
