import type { ChangeEvent } from 'react';
import { useState, type FormEvent } from 'react';
import useDados from '../utils/useDados';
import { professorService, usuarioService } from '../services';
import type { Professor, Titulacao } from '../models';
import { getError } from '../utils/domain';
import Alert from '../components/Alert';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import Select from '../components/Select';
import Table from '../components/Table';
import Loading from '../components/Loading';
import Modal from '../components/Modal';
interface Campos {
    nome: string;
    email: string;
    senha: string;
    siape: string;
    titulacao: Titulacao;
    areaAtuacao: string;
    externo: boolean;
    instituicaoOrigem: string;
}
const defaultForm: Campos = { nome: '', email: '', senha: '123', siape: '', titulacao: 'MESTRE', areaAtuacao: '', externo: false, instituicaoOrigem: '' };
export default function Professores() {
    const { dados, carregando, erro, atualizar } = useDados();
    const [editando, setEditando] = useState<Professor | null>(null);
    const [aberto, setAberto] = useState(false);
    const [form, setForm] = useState<Campos>(defaultForm);
    const [mensagem, setMensagem] = useState('');
    const [falha, setFalha] = useState('');
    const [saving, setSaving] = useState(false);
    if (carregando)
        return <Loading />;
    if (erro || !dados)
        return <Alert variant="danger">{erro || 'Erro ao carregar.'}</Alert>;
    function set(p: Partial<Campos>) { setForm(x => ({ ...x, ...p })); }
    function abrir(p?: Professor) { setEditando(p || null); const u = p ? dados!.usuarios.find(x => x.id === p.usuarioId) : null; setForm(p ? { nome: u?.nome || '', email: u?.email || '', senha: u?.senha || '123', siape: p.siape, titulacao: p.titulacao, areaAtuacao: p.areaAtuacao, externo: p.externo, instituicaoOrigem: p.instituicaoOrigem || '' } : { ...defaultForm }); setFalha(''); setAberto(true); }
    async function salvar(e: FormEvent) { e.preventDefault(); setFalha(''); if (!form.nome.trim() || !form.email.includes('@') || !form.siape.trim() || !form.areaAtuacao.trim() || !form.senha.trim()) {
        setFalha('Preencha todos os campos obrigatórios.');
        return;
    } if (form.externo && !form.instituicaoOrigem.trim()) {
        setFalha('Informe a instituição de origem do membro externo.');
        return;
    } if (dados!.usuarios.some(u => u.email === form.email && u.id !== editando?.usuarioId)) {
        setFalha('O e-mail já está cadastrado.');
        return;
    } if (dados!.professores.some(p => p.siape === form.siape && p.id !== editando?.id)) {
        setFalha('O SIAPE já está cadastrado.');
        return;
    } setSaving(true); try {
        const dadosProfessor = { siape: form.siape, titulacao: form.titulacao, areaAtuacao: form.areaAtuacao, externo: form.externo, instituicaoOrigem: form.externo ? form.instituicaoOrigem : '' };
        if (editando) {
            await usuarioService.atualizar(editando.usuarioId, { nome: form.nome, email: form.email, senha: form.senha });
            await professorService.atualizar(editando.id, dadosProfessor);
        }
        else {
            const usuario = await usuarioService.criar({ nome: form.nome, email: form.email, senha: form.senha, perfil: 'PROFESSOR', ativo: true, criadoEm: new Date().toISOString() });
            await professorService.criar({ ...dadosProfessor, usuarioId: usuario.id });
        }
        setAberto(false);
        setMensagem('Cadastro de professor salvo com sucesso.');
        await atualizar();
    }
    catch (e) {
        setFalha(getError(e));
    }
    finally {
        setSaving(false);
    } }
    async function remover(p: Professor) { if (dados!.tccs.some(t => t.orientadorId === p.id || t.coorientadorId === p.id) || dados!.membros.some(m => m.professorId === p.id)) {
        setFalha('Este professor está vinculado a um TCC ou banca e não pode ser excluído.');
        return;
    } if (!window.confirm(`Excluir professor ${dados!.usuarios.find(u => u.id === p.usuarioId)?.nome}?`))
        return; try {
        await professorService.excluir(p.id);
        await usuarioService.excluir(p.usuarioId);
        setMensagem('Professor excluído.');
        await atualizar();
    }
    catch (e) {
        setFalha(getError(e));
    } }
    return <><div className="d-flex justify-content-between align-items-center gap-2 mb-4 flex-wrap"><div><h2 className="page-heading">Professores</h2><p className="page-lead">Gerencie dados acadêmicos e membros externos.</p></div><Button icon="person-plus" onClick={() => abrir()}>Adicionar professor</Button></div>{mensagem && <Alert variant="success">{mensagem}</Alert>}{falha && !aberto && <Alert variant="danger">{falha}</Alert>}
 <Card title={`${dados.professores.length} professores cadastrados`}><Table data={dados.professores} rowKey={p => p.id} columns={[{ label: 'Nome / E-mail', render: p => <><strong>{dados.usuarios.find(u => u.id === p.usuarioId)?.nome}</strong><small className="d-block text-muted">{dados.usuarios.find(u => u.id === p.usuarioId)?.email}</small></> }, { label: 'SIAPE', render: p => p.siape }, { label: 'Titulação', render: p => p.titulacao }, { label: 'Área de atuação', render: p => p.areaAtuacao }, { label: 'Externo', render: p => p.externo ? 'Sim' : 'Não' }]} renderActions={p => <><Button size="sm" variant="outline-primary" icon="pencil" onClick={() => abrir(p)}>Editar</Button><Button size="sm" variant="outline-danger" icon="trash" onClick={() => void remover(p)}>Excluir</Button></>}/></Card>
 <Modal show={aberto} title={editando ? 'Editar professor' : 'Cadastrar professor'} onClose={() => setAberto(false)}><form onSubmit={salvar}>{falha && <Alert variant="danger">{falha}</Alert>}<div className="row"><div className="col-md-6"><Input label="Nome completo" name="nome" value={form.nome} onChange={v => set({ nome: v })} required/></div><div className="col-md-6"><Input label="E-mail" name="email" type="email" value={form.email} onChange={v => set({ email: v })} required/></div><div className="col-md-6"><Input label="Senha de demonstração" name="senha" value={form.senha} onChange={v => set({ senha: v })} required/></div><div className="col-md-6"><Input label="SIAPE" name="siape" value={form.siape} onChange={v => set({ siape: v })} required/></div><div className="col-md-6"><Select label="Titulação" name="titulacao" value={form.titulacao} onChange={v => set({ titulacao: v as Titulacao })} options={['ESPECIALISTA', 'MESTRE', 'DOUTOR'].map(x => ({ value: x, label: x }))}/></div><div className="col-md-6"><Input label="Área de atuação" name="areaAtuacao" value={form.areaAtuacao} onChange={v => set({ areaAtuacao: v })} required/></div></div><label className="form-check mb-3"><input type="checkbox" className="form-check-input" checked={form.externo} onChange={(e: ChangeEvent<HTMLInputElement>) => set({ externo: e.target.checked })}/><span className="form-check-label">Membro externo à instituição</span></label>{form.externo && <Input label="Instituição de origem" name="instituicaoOrigem" value={form.instituicaoOrigem} onChange={v => set({ instituicaoOrigem: v })} required/>}<div className="d-flex justify-content-end gap-2"><Button variant="outline-secondary" onClick={() => setAberto(false)}>Cancelar</Button><Button type="submit" loading={saving}>Salvar professor</Button></div></form></Modal></>;
}
