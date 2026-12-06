import CrudManager from '../components/CrudManager';
import Input from '../components/Input';
import type { Curso } from '../models';
import { cursoService } from '../services';
import { useAuth } from '../context/AuthContext';
export default function Cursos() { const { usuario } = useAuth(); const vazio: Omit<Curso, 'id'> = { nome: '', codigo: '', coordenadorId: usuario?.id || 7 }; return <CrudManager<Curso> title="Cursos" description="Cadastre e mantenha os cursos da instituição." singular="Curso" empty={vazio} service={cursoService} columns={[{ label: 'Código', render: c => <strong>{c.codigo}</strong> }, { label: 'Nome', render: c => c.nome }]} validate={(v, lista, id) => !v.nome.trim() || !v.codigo.trim() ? 'Informe nome e código.' : lista.some(c => c.id !== id && c.codigo === v.codigo) ? 'Já existe um curso com este código.' : ''} renderForm={(v, set) => <><Input label="Código" name="codigo" value={v.codigo} onChange={x => set({ codigo: x })} required/><Input label="Nome do curso" name="nome" value={v.nome} onChange={x => set({ nome: x })} required/></>}/>; }
