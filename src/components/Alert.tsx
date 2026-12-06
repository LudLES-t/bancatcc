import type { ReactNode } from 'react';
export interface AlertProps {
    variant?: 'danger' | 'success' | 'warning' | 'info';
    children: ReactNode;
    onClose?: () => void;
}
export default function Alert({ variant = 'info', children, onClose }: AlertProps) { return <div className={`alert alert-${variant} d-flex justify-content-between align-items-start gap-3`} role="alert"><div>{children}</div>{onClose && <button className="btn-close" aria-label="Fechar" onClick={onClose}/>}</div>; }
