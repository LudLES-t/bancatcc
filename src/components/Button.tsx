import type { ButtonHTMLAttributes, ReactNode } from 'react';
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    children: ReactNode;
    variant?: string;
    size?: 'sm' | 'lg';
    loading?: boolean;
    icon?: string;
}
export default function Button({ children, variant = 'primary', size, loading = false, icon, className = '', type = 'button', disabled, ...props }: ButtonProps) {
    return <button type={type} disabled={disabled || loading} className={`btn btn-${variant} ${size ? `btn-${size}` : ''} ${className}`} {...props}>{loading ? <span className="spinner-border spinner-border-sm me-2" aria-hidden="true"/> : icon ? <i className={`bi bi-${icon} me-2`}/> : null}{children}</button>;
}
