import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import useDados from '../utils/useDados';
import { tccService } from '../services';
import type { Tcc } from '../models';
import { getError, readable, formatDate } from '../utils/domain';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import Select from '../components/Select';
import TextArea from '../components/TextArea';
import Loading from '../components/Loading';
import Modal from '../components/Modal';
export default function MeusTccs() {
    const { usuario } = useAuth();
    const { dados, carregando, erro, atualizar } = useDados();
    const [show, setShow] = useState(false);
    const [editing, setEditing] = useState<number | null>(null);
    const [titulo, setTitulo] = useState('');
    const [resumo, setResumo] = useState('');
    const [palavras, setPalavras] = useState('');
    const [orientador, setOrientador] = useState('');
    const [coorientador, setCoorientador] = useState('');
    const [periodo, setPeriodo] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [falha, setFalha] = useState('');
    const [saving, setSaving] = useState(false);
    if (carregando)
        return <Loading />;
    if (erro || !dados)
        return <Alert variant="danger">{erro || 'Erro ao carregar.'}</Alert>;
    const aluno = dados.alunos.find(a => a.usuarioId === usuario?.id);
    const tccs = dados.tccs.filter(t => t.alunoId === aluno?.id);
    const professorOptions = dados.professores.map(p => ({ value: p.id, label: dados.usuarios.find(u => u.id === p.usuarioId)?.nome || `Professor ${p.id}` }));
    const clear = () => { setEditing(null); setTitulo(''); setResumo(''); setPalavras(''); setOrientador(''); setCoorientador(''); setPeriodo(String(dados.periodos[0]?.id || '')); setFalha(''); };
    function abrir(tcc?: Tcc) { clear(); if (tcc) {
        setEditing(tcc.id);
        setTitulo(tcc.titulo);
        setResumo(tcc.resumo);
        setPalavras(tcc.palavrasChave);
        setOrientador(String(tcc.orientadorId));
        setCoorientador(String(tcc.coorientadorId || ''));
        setPeriodo(String(tcc.periodoId));
    } setShow(true); }
    async function salvar(e: FormEvent) { e.preventDefault(); setFalha(''); if (!aluno) {
        setFalha('Aluno não encontrado no cadastro.');
        return;
    } if (!titulo.trim() || !resumo.trim() || !orientador || !periodo) {
        setFalha('Preencha os campos obrigatórios.');
        return;
    } if (coorientador && coorientador === orientador) {
        setFalha('O coorientador precisa ser diferente do orientador.');
        return;
    } setSaving(true); try {
        const base = { titulo: titulo.trim(), resumo: resumo.trim(), palavrasChave: palavras.trim(), orientadorId: Number(orientador), coorientadorId: coorientador ? Number(coorientador) : null, periodoId: Number(periodo) };
        if (editing) {
            await tccService.atualizar(editing, base);
        }
        else {
            await tccService.criar({ ...base, alunoId: aluno.id, status: 'EM_ANDAMENTO', criadoEm: new Date().toISOString() });
        }
        setShow(false);
        setMensagem(editing ? 'TCC atualizado com sucesso.' : 'TCC cadastrado com sucesso.');
        await atualizar();
    }
    catch (e) {
        setFalha(getError(e));
    }
    finally {
        setSaving(false);
    } }
    return <><div className="d-flex justify-content-between align-items-center mb-4 gap-2 flex-wrap"><div><h2 className="page-heading mb-1">Meus trabalhos</h2><p className="page-lead mb-0">Cadastre seu TCC e acompanhe o histórico de versões.</p></div><Button icon="plus-lg" onClick={() => abrir()}>Cadastrar TCC</Button></div>{mensagem && <Alert variant="success" onClose={() => setMensagem('')}>{mensagem}</Alert>}
 {tccs.map(t => <Card key={t.id} title={t.titulo} action={<Badge status={t.status}>{readable(t.status)}</Badge>}><div className="row"><div className="col-lg-8"><p className="text-muted small">{t.resumo}</p><p className="small mb-1"><strong>Orientador:</strong> {dados.usuarios.find(u => u.id === dados.professores.find(p => p.id === t.orientadorId)?.usuarioId)?.nome}</p><p className="small"><strong>Palavras-chave:</strong> {t.palavrasChave || '—'} <span className="text-muted ms-2">· Criado em {formatDate(t.criadoEm)}</span></p></div><div className="col-lg-4"><div className="soft-panel small mb-3"><strong>Arquivos enviados</strong><div className="fs-5 fw-bold text-primary">{dados.arquivos.filter(a => a.tccId === t.id).length}</div><span className="text-muted">Versões registradas</span></div></div></div><div className="d-flex flex-wrap gap-2"><Link to={`/envio-pdf/${t.id}`} className="btn btn-primary btn-sm"><i className="bi bi-cloud-arrow-up me-1"/> Enviar PDF / histórico</Link>{t.status === 'EM_ANDAMENTO' && <Button size="sm" variant="outline-secondary" icon="pencil" onClick={() => abrir(t)}>Editar TCC</Button>}{t.status === 'APTO_BANCA' && <Link className="btn btn-outline-primary btn-sm" to="/solicitar-banca">Solicitar banca</Link>}</div></Card>)}{!tccs.length && <Card><div className="empty-state"><i className="bi bi-journal-text"/>Nenhum TCC cadastrado. Comece clicando em “Cadastrar TCC”.</div></Card>}
 <Modal show={show} title={editing ? 'Editar TCC' : 'Cadastrar TCC'} onClose={() => setShow(false)}><form onSubmit={salvar}>{falha && <Alert variant="danger">{falha}</Alert>}<Input label="Título do TCC" name="titulo" value={titulo} onChange={setTitulo} required/><TextArea label="Resumo" name="resumo" value={resumo} onChange={setResumo} rows={4} required/><Input label="Palavras-chave" name="palavras" value={palavras} onChange={setPalavras} placeholder="IA; saúde; redes neurais"/><div className="row"><div className="col-md-6"><Select label="Orientador" name="orientador" value={orientador} onChange={setOrientador} options={professorOptions} required/></div><div className="col-md-6"><Select label="Coorientador (opcional)" name="coorientador" value={coorientador} onChange={setCoorientador} options={professorOptions}/></div></div><Select label="Período letivo" name="periodo" value={periodo} onChange={setPeriodo} options={dados.periodos.map(p => ({ value: p.id, label: p.descricao }))} required/><div className="d-flex justify-content-end gap-2"><Button variant="outline-secondary" onClick={() => setShow(false)}>Cancelar</Button><Button type="submit" loading={saving}>Salvar TCC</Button></div></form></Modal></>;
}
