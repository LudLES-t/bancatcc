import { useState, type ReactNode } from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
export default function AppShell({ title, children }: {
    title: string;
    children: ReactNode;
}) { const [menu, setMenu] = useState(false); return <div className="app-shell"><div className={`sidebar-mobile ${menu ? 'is-open' : ''}`}><Sidebar onNavigate={() => setMenu(false)}/></div><button className="mobile-menu btn btn-primary d-lg-none" onClick={() => setMenu(!menu)} aria-label="Abrir menu"><i className="bi bi-list"/></button><main className="main-area"><Navbar title={title}/><div className="page-content">{children}</div></main>{menu && <div className="mobile-overlay d-lg-none" onClick={() => setMenu(false)}/>}</div>; }
