import type { ReactNode } from 'react';
export interface ModalProps {
    show: boolean;
    title: string;
    onClose: () => void;
    children: ReactNode;
    footer?: ReactNode;
    size?: 'lg' | 'xl';
}
export default function Modal({ show, title, onClose, children, footer, size = 'lg' }: ModalProps) { if (!show)
    return null; return <div className="modal d-block modal-backdrop-custom" role="dialog" aria-modal="true"><div className={`modal-dialog modal-dialog-centered modal-${size}`}><div className="modal-content"><div className="modal-header"><h2 className="modal-title fs-5">{title}</h2><button type="button" className="btn-close" aria-label="Fechar" onClick={onClose}/></div><div className="modal-body">{children}</div>{footer && <div className="modal-footer">{footer}</div>}</div></div></div>; }
