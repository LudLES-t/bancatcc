import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth } from './context/AuthContext';
import type { PerfilUsuario } from './models';
import AppShell from './components/AppShell';
import Login from './pages/Login';
import PainelAluno from './pages/PainelAluno';
import MeusTccs from './pages/MeusTccs';
import EnvioPdf from './pages/EnvioPdf';
import RevisaoPdf from './pages/RevisaoPdf';
import SolicitarBanca from './pages/SolicitarBanca';
import AgendaBancas from './pages/AgendaBancas';
import AvaliacaoBanca from './pages/AvaliacaoBanca';
import Salas from './pages/Salas';
import Periodos from './pages/Periodos';
import Professores from './pages/Professores';
import Cursos from './pages/Cursos';
import Disponibilidade from './pages/Disponibilidade';
import Notificacoes from './pages/Notificacoes';
import AtaBanca from './pages/AtaBanca';
function Protected({ children, roles, title }: {
    children: ReactNode;
    roles?: PerfilUsuario[];
    title: string;
}) { const { usuario } = useAuth(); const { pathname } = useLocation(); if (!usuario)
    return <Navigate to="/login" state={{ from: pathname }} replace/>; if (roles && !roles.includes(usuario.perfil))
    return <Navigate to="/" replace/>; return <AppShell title={title}>{children}</AppShell>; }
const title = (title: string, element: ReactNode, roles?: PerfilUsuario[]) => <Protected title={title} roles={roles}>{element}</Protected>;
export default function App() { const { usuario } = useAuth(); return <Routes><Route path="/login" element={<Login />}/><Route path="/" element={title('Painel inicial', <PainelAluno />)}/><Route path="/meus-tccs" element={title('Meu TCC / PDF', <MeusTccs />, ['ALUNO'])}/><Route path="/envio-pdf/:id" element={title('Envio do PDF', <EnvioPdf />, ['ALUNO'])}/><Route path="/solicitar-banca" element={title('Solicitar banca', <SolicitarBanca />, ['ALUNO'])}/><Route path="/revisao" element={title('Revisão de PDFs', <RevisaoPdf />, ['PROFESSOR'])}/><Route path="/avaliacoes" element={title('Avaliação das bancas', <AvaliacaoBanca />, ['PROFESSOR'])}/><Route path="/disponibilidade" element={title('Disponibilidade', <Disponibilidade />, ['PROFESSOR'])}/><Route path="/agenda" element={title('Agenda de bancas', <AgendaBancas />, ['COORDENADOR'])}/><Route path="/salas" element={title('Salas', <Salas />, ['COORDENADOR'])}/><Route path="/periodos" element={title('Períodos letivos', <Periodos />, ['COORDENADOR'])}/><Route path="/professores" element={title('Professores', <Professores />, ['COORDENADOR'])}/><Route path="/cursos" element={title('Cursos', <Cursos />, ['COORDENADOR'])}/><Route path="/notificacoes" element={title('Notificações', <Notificacoes />)}/><Route path="/ata/:id" element={title('Ata da banca', <AtaBanca />, ['PROFESSOR', 'COORDENADOR'])}/><Route path="*" element={<Navigate to={usuario ? '/' : '/login'} replace/>}/></Routes>; }
