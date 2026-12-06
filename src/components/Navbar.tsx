import { useAuth } from '../context/AuthContext';
import type { ReactNode } from 'react';
export interface NavbarProps {
    title?: string;
    actions?: ReactNode;
}
export default function Navbar({ title = 'Visão geral', actions }: NavbarProps) { const { usuario, sair } = useAuth(); return <header className="topbar"><div><div className="topbar-eyebrow">BancaTCC <span> / </span> Período letivo 2026-2</div><h1 className="topbar-title">{title}</h1></div><div className="d-flex align-items-center gap-3"><div>{actions}</div><div className="user-meta text-end d-none d-sm-block"><strong>{usuario?.nome}</strong><small>{usuario?.perfil === 'ALUNO' ? 'Aluno' : usuario?.perfil === 'PROFESSOR' ? 'Professor(a)' : 'Coordenação'}</small></div><div className="user-avatar">{usuario?.nome.split(' ').map(x => x.charAt(0)).slice(0, 2).join('')}</div><button className="btn btn-sm btn-light border" title="Sair" onClick={sair}><i className="bi bi-box-arrow-right"/></button></div></header>; }
