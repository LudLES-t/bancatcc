import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import useDados from '../utils/useDados';
import { bancaService, tccService } from '../services';
import { notificar } from '../utils/notify';
import type { Banca, StatusBanca } from '../models';
import { conflitoSala, getError, readable, formatDate, toLocalInput } from '../utils/domain';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import Select from '../components/Select';
import Modal from '../components/Modal';
import Table from '../components/Table';
import Loading from '../components/Loading';
export default function AgendaBancas() {
    const { dados, carregando, erro, atualizar } = useDados();
    const [filtro, setFiltro] = useState('');
    const [selec, setSelec] = useState<Banca | null>(null);
    const [dataHora, setDataHora] = useState('');
    const [sala, setSala] = useState('');
    const [modalidade, setModalidade] = useState('PRESENCIAL');
    const [link, setLink] = useState('');
    const [acao, setAcao] = useState<'CONFIRMADA' | 'REAGENDADA'>('CONFIRMADA');
    const [saving, setSaving] = useState(false);
    const [falha, setFalha] = useState('');
    const [mensagem, setMensagem] = useState('');
    if (carregando)
        return <Loading />;
    if (erro || !dados)
        return <Alert variant="danger">{erro || 'Erro ao carregar.'}</Alert>;
    const atual = dados;
    const bancas = [...atual.bancas].filter(b => !filtro || b.status === filtro).sort((a, b) => a.dataHoraInicio.localeCompare(b.dataHoraInicio));
    function abrir(b: Banca, status: 'CONFIRMADA' | 'REAGENDADA') { setSelec(b); setDataHora(toLocalInput(b.dataHoraInicio)); setSala(String(b.salaId || '')); setModalidade(b.modalidade); setLink(b.linkRemoto || ''); setAcao(status); setFalha(''); }
    async function alterar(b: Banca, status: StatusBanca, change?: Partial<Banca>) { try {
        await bancaService.atualizar(b.id, { status, ...change });
        const tcc = atual.tccs.find(t => t.id === b.tccId);
        if (tcc) {
            await tccService.atualizar(tcc.id, { status: status === 'CANCELADA' ? 'APTO_BANCA' : status === 'CONFIRMADA' ? 'AGENDADO' : tcc.status });
            const aluno = atual.alunos.find(a => a.id === tcc.alunoId);
            if (aluno)
                await notificar(aluno.usuarioId, 'AGENDAMENTO', `A banca do TCC "${tcc.titulo}" foi atualizada para ${readable(status)}.`, b.id);
        }
        setSelec(null);
        setMensagem('Agenda atualizada com sucesso.');
        await atualizar();
    }
    catch (e) {
        setFalha(getError(e));
    } }
    async function salvar(e: FormEvent) { e.preventDefault(); if (!selec)
        return; setFalha(''); if (!dataHora || !Number.isFinite(Date.parse(dataHora))) {
        setFalha('Data e horário inválidos.');
        return;
    } if (modalidade !== 'REMOTA' && !sala) {
        setFalha('É necessário informar uma sala.');
        return;
    } if (modalidade !== 'PRESENCIAL' && !/^https?:\/\//i.test(link)) {
        setFalha('Informe um link remoto válido.');
        return;
    } const changed = { dataHoraInicio: new Date(dataHora).toISOString(), salaId: modalidade === 'REMOTA' ? null : Number(sala), modalidade: modalidade as Banca['modalidade'], linkRemoto: modalidade === 'PRESENCIAL' ? '' : link }; if (conflitoSala({ ...changed, duracaoMinutos: selec.duracaoMinutos }, atual.bancas, selec.id)) {
        setFalha('Já existe uma banca nessa sala e horário. Escolha outro intervalo.');
        return;
    } setSaving(true); await alterar(selec, acao, changed); setSaving(false); }
    async function cancelar(b: Banca) { if (!window.confirm('Deseja cancelar esta banca?'))
        return; setFalha(''); setSaving(true); await alterar(b, 'CANCELADA'); setSaving(false); }
    return <><div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3"><div><h2 className="page-heading mb-1">Agenda de bancas — 2026-2</h2><p className="page-lead">Confirme, reagende ou cancele as solicitações.</p></div><div className="d-flex gap-2 align-items-end"><Select label="Filtrar por status" name="status" value={filtro} onChange={setFiltro} placeholder="Todos os status" options={['SOLICITADA', 'CONFIRMADA', 'REAGENDADA', 'REALIZADA', 'CANCELADA'].map(x => ({ value: x, label: readable(x) }))}/></div></div>{mensagem && <Alert variant="success">{mensagem}</Alert>}{falha && <Alert variant="danger">{falha}</Alert>}
 <div className="row g-3 mb-4"><div className="col-md-4"><div className="kpi-card kpi-gold"><span className="kpi-title">Solicitadas</span><h3>{atual.bancas.filter(b => b.status === 'SOLICITADA').length}</h3></div></div><div className="col-md-4"><div className="kpi-card kpi-sky"><span className="kpi-title">Confirmadas</span><h3>{atual.bancas.filter(b => b.status === 'CONFIRMADA').length}</h3></div></div><div className="col-md-4"><div className="kpi-card kpi-green"><span className="kpi-title">Realizadas</span><h3>{atual.bancas.filter(b => b.status === 'REALIZADA').length}</h3></div></div></div>
 <Card title="Bancas agendadas"><Table data={bancas} rowKey={b => b.id} columns={[{ label: 'Data / Hora', render: b => <strong>{formatDate(b.dataHoraInicio)}</strong> }, { label: 'Aluno / TCC', render: b => <div><strong>{atual.usuarios.find(u => u.id === atual.alunos.find(a => a.id === atual.tccs.find(t => t.id === b.tccId)?.alunoId)?.usuarioId)?.nome}</strong><small className="d-block text-muted">{atual.tccs.find(t => t.id === b.tccId)?.titulo}</small></div> }, { label: 'Sala', render: b => b.modalidade === 'REMOTA' ? 'Remota' : atual.salas.find(s => s.id === b.salaId)?.nome || '—' }, { label: 'Membros', render: b => <span>{atual.membros.filter(m => m.bancaId === b.id && m.papel !== 'SUPLENTE').length} titulares</span> }, { label: 'Status', render: b => <Badge status={b.status}>{readable(b.status)}</Badge> }]} renderActions={b => <>{['SOLICITADA', 'REAGENDADA'].includes(b.status) && <Button size="sm" variant="success" onClick={() => abrir(b, 'CONFIRMADA')}>Confirmar</Button>}{['SOLICITADA', 'CONFIRMADA', 'REAGENDADA'].includes(b.status) && <><Button size="sm" variant="outline-primary" onClick={() => abrir(b, 'REAGENDADA')}>Reagendar</Button><Button size="sm" variant="outline-danger" loading={saving} onClick={() => void cancelar(b)}>Cancelar</Button></>}{b.status === 'REALIZADA' && <Link to={`/ata/${b.id}`} className="btn btn-outline-primary btn-sm">Ata</Link>}</>}/></Card>
 <Modal show={Boolean(selec)} title={`${acao === 'CONFIRMADA' ? 'Confirmar' : 'Reagendar'} banca #${selec?.id}`} onClose={() => setSelec(null)}><form onSubmit={salvar}>{falha && <Alert variant="danger">{falha}</Alert>}<Input label="Data e horário" name="agendaData" type="datetime-local" value={dataHora} onChange={setDataHora} required/><Select label="Modalidade" name="modalidade" value={modalidade} onChange={setModalidade} options={[{ value: 'PRESENCIAL', label: 'Presencial' }, { value: 'REMOTA', label: 'Remota' }, { value: 'HIBRIDA', label: 'Híbrida' }]}/>{modalidade !== 'REMOTA' && <Select label="Sala" name="sala" value={sala} onChange={setSala} options={atual.salas.map(s => ({ value: s.id, label: `${s.nome} · bloco ${s.bloco}` }))} required/>}{modalidade !== 'PRESENCIAL' && <Input label="Link remoto" type="url" name="link" value={link} onChange={setLink} required/>}<div className="d-flex justify-content-end gap-2"><Button variant="outline-secondary" onClick={() => setSelec(null)}>Voltar</Button><Button type="submit" loading={saving}>Salvar</Button></div></form></Modal></>;
}
