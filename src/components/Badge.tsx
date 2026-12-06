import type { ReactNode } from 'react';
export interface BadgeProps {
    children: ReactNode;
    variant?: string;
    status?: string;
}
export default function Badge({ children, variant, status }: BadgeProps) { const key = (status || String(children)).toUpperCase(); const color = variant || ({ APROVADO: 'success', APROVADO_ORIENTADOR: 'success', CONFIRMADA: 'success', ACEITO: 'success', PUBLICADO: 'success', APTO_BANCA: 'success', AGENDADO: 'info', REALIZADA: 'info', SOLICITADA: 'warning', PENDENTE: 'warning', EM_ANDAMENTO: 'secondary', REAGENDADA: 'primary', REJEITADO: 'danger', REPROVADO: 'danger', RECUSADO: 'danger', CANCELADA: 'danger', APROVADO_COM_RESSALVAS: 'warning' } as Record<string, string>)[key] || 'secondary'; return <span className={`badge rounded-pill text-bg-${color} status-badge`}>{children}</span>; }
