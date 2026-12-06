import { useState, type FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import useDados from '../utils/useDados';
import { bancaService, membroService } from '../services';
import { notificar } from '../utils/notify';
import type { ModalidadeBanca, Banca } from '../models';
import { conflitoSala, getError, formatDate, readable } from '../utils/domain';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import Select from '../components/Select';
import Loading from '../components/Loading';
import Table from '../components/Table';
export default function SolicitarBanca() {
    const { usuario } = useAuth();
    const { dados, carregando, erro, atualizar } = useDados();
    const [tccId, setTccId] = useState('');
    const [presidente, setPresidente] = useState('');
    const [avaliador1, setAvaliador1] = useState('');
    const [avaliador2, setAvaliador2] = useState('');
    const [suplente, setSuplente] = useState('');
    const [dataHora, setDataHora] = useState('');
    const [duracao, setDuracao] = useState('90');
    const [modalidade, setModalidade] = useState<ModalidadeBanca>('PRESENCIAL');
    const [salaId, setSalaId] = useState('');
    const [linkRemoto, setLinkRemoto] = useState('');
    const [falha, setFalha] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [saving, setSaving] = useState(false);
    if (carregando)
        return <Loading />;
    if (erro || !dados)
        return <Alert variant="danger">{erro || 'Erro ao carregar.'}</Alert>;
    const atual = dados;
    const aluno = atual.alunos.find(a => a.usuarioId === usuario?.id);
    const meusTccs = atual.tccs.filter(t => t.alunoId === aluno?.id);
    const vagas = meusTccs.filter(t => t.status === 'APTO_BANCA' && !atual.bancas.some(b => b.tccId === t.id && b.status !== 'CANCELADA'));
    const bancaExistentes = atual.bancas.filter(b => meusTccs.some(t => t.id === b.tccId));
    const escolhido = meusTccs.find(t => t.id === Number(tccId));
    const profOptions = atual.professores.map(p => ({ value: p.id, label: atual.usuarios.find(u => u.id === p.usuarioId)?.nome || `Professor ${p.id}` }));
    const membrosIds = [presidente, avaliador1, avaliador2].filter(Boolean).map(Number);
    const disponibilidades = atual.disponibilidades.filter(d => membrosIds.includes(d.professorId));
    const sugestoes = disponibilidades.length && membrosIds.length === 3 && membrosIds.every(id => disponibilidades.some(d => d.professorId === id)) ? disponibilidades.filter(d => d.professorId === membrosIds[0]).flatMap(d => { const candidatos: string[] = []; const inicio = new Date(d.inicio).getTime(), fim = new Date(d.fim).getTime(); for (let time = inicio; time + Number(duracao) * 60000 <= fim; time += 30 * 60000) {
        if (membrosIds.every(id => disponibilidades.some(x => x.professorId === id && new Date(x.inicio).getTime() <= time && new Date(x.fim).getTime() >= time + Number(duracao) * 60000))) {
            const potencial: Pick<Banca, 'salaId' | 'dataHoraInicio' | 'duracaoMinutos'> = { salaId: modalidade === 'REMOTA' ? null : Number(salaId) || null, dataHoraInicio: new Date(time).toISOString(), duracaoMinutos: Number(duracao) };
            if (!conflitoSala(potencial, atual.bancas))
                candidatos.push(new Date(time).toISOString());
        }
    } return candidatos; }).slice(0, 10) : [];
    async function solicitar(e: FormEvent) {
        e.preventDefault();
        setFalha('');
        if (!escolhido || !vagas.some(t => t.id === escolhido.id)) {
            setFalha('Selecione um TCC apto para banca, sem solicitação ativa.');
            return;
        }
        const ids = [presidente, avaliador1, avaliador2, suplente].filter(Boolean);
        if (ids.length < 3 || new Set(ids).size !== ids.length) {
            setFalha('Escolha presidente e dois avaliadores distintos. O suplente, se houver, também deve ser diferente.');
            return;
        }
        if (!dataHora || !Number.isFinite(Date.parse(dataHora)) || new Date(dataHora) <= new Date()) {
            setFalha('Informe uma data e horário futuros.');
            return;
        }
        if (!Number(duracao) || Number(duracao) < 30) {
            setFalha('A duração deve ser de pelo menos 30 minutos.');
            return;
        }
        if (modalidade !== 'REMOTA' && !salaId) {
            setFalha('Selecione uma sala para banca presencial ou híbrida.');
            return;
        }
        if (modalidade !== 'PRESENCIAL' && !/^https?:\/\//i.test(linkRemoto)) {
            setFalha('Informe um link remoto completo iniciado por https:// ou http://.');
            return;
        }
        const aprovado = [...atual.arquivos].filter(a => a.tccId === escolhido.id && a.tipo === 'PRE_BANCA' && a.status === 'APROVADO_ORIENTADOR').sort((a, b) => b.versao - a.versao)[0];
        if (!aprovado) {
            setFalha('Não existe PDF pré-banca aprovado pelo orientador.');
            return;
        }
        const proposta = { tccId: escolhido.id, salaId: modalidade === 'REMOTA' ? null : Number(salaId), arquivoAvaliadoId: aprovado.id, dataHoraInicio: new Date(dataHora).toISOString(), duracaoMinutos: Number(duracao), modalidade, linkRemoto: modalidade === 'PRESENCIAL' ? '' : linkRemoto, status: 'SOLICITADA' as const, criadoEm: new Date().toISOString() };
        if (conflitoSala(proposta, atual.bancas)) {
            setFalha('Conflito: já há uma banca nesta sala em horário sobreposto. Escolha outro horário ou sala.');
            return;
        }
        setSaving(true);
        try {
            const banca = await bancaService.criar(proposta);
            const lista = [{ professorId: Number(presidente), papel: 'PRESIDENTE' as const }, { professorId: Number(avaliador1), papel: 'AVALIADOR' as const }, { professorId: Number(avaliador2), papel: 'AVALIADOR' as const }, ...(suplente ? [{ professorId: Number(suplente), papel: 'SUPLENTE' as const }] : [])];
            await Promise.all(lista.map(m => membroService.criar({ ...m, bancaId: banca.id, statusConvite: 'PENDENTE' })));
            await notificar(usuario!.id, 'AGENDAMENTO', `Solicitação de banca registrada para ${new Date(dataHora).toLocaleString('pt-BR')}.`, banca.id);
            await Promise.all(lista.map(async (m) => { const prof = atual.professores.find(p => p.id === m.professorId); if (prof)
                await notificar(prof.usuarioId, 'CONVITE', `Você foi indicado(a) para uma banca em ${new Date(dataHora).toLocaleString('pt-BR')}.`, banca.id); }));
            await Promise.all(atual.usuarios.filter(u => u.perfil === 'COORDENADOR').map(u => notificar(u.id, 'AGENDAMENTO', `Nova solicitação de banca para o TCC "${escolhido.titulo}".`, banca.id)));
            setMensagem('Solicitação enviada! Aguarde a confirmação da coordenação.');
            setTccId('');
            setDataHora('');
            await atualizar();
        }
        catch (e) {
            setFalha(getError(e));
        }
        finally {
            setSaving(false);
        }
    }
    return <><div className="mb-4"><h2 className="page-heading">Solicitar agendamento de banca</h2><p className="page-lead">Escolha os membros, o horário e a modalidade da defesa.</p></div>{mensagem && <Alert variant="success">{mensagem}</Alert>}{falha && <Alert variant="danger">{falha}</Alert>}
 <div className="row g-3"><div className="col-xl-8"><Card title="Nova solicitação" subtitle="Disponível apenas para trabalhos com PDF pré-banca aprovado"><form onSubmit={solicitar}><Select label="TCC apto para banca" name="tcc" value={tccId} onChange={v => { setTccId(v); const t = meusTccs.find(x => x.id === Number(v)); setPresidente(t ? String(t.orientadorId) : ''); }} options={vagas.map(t => ({ value: t.id, label: t.titulo }))} required/>{!vagas.length && <div className="callout mb-3">Não há TCCs disponíveis para nova solicitação. O PDF deve estar aprovado e a banca ainda não pode ter sido solicitada.</div>}<div className="section-caption mt-3 mb-2">1. Composição da banca</div><div className="row"><div className="col-md-6"><Select label="Presidente" name="presidente" value={presidente} onChange={setPresidente} options={profOptions} required/></div><div className="col-md-6"><Select label="Avaliador 1" name="av1" value={avaliador1} onChange={setAvaliador1} options={profOptions} required/></div><div className="col-md-6"><Select label="Avaliador 2" name="av2" value={avaliador2} onChange={setAvaliador2} options={profOptions} required/></div><div className="col-md-6"><Select label="Suplente (opcional)" name="sup" value={suplente} onChange={setSuplente} options={profOptions}/></div></div><div className="section-caption mt-2 mb-2">2. Local e modalidade</div><div className="row"><div className="col-md-6"><Select label="Modalidade" name="modalidade" value={modalidade} onChange={v => setModalidade(v as ModalidadeBanca)} options={[{ value: 'PRESENCIAL', label: 'Presencial' }, { value: 'REMOTA', label: 'Remota' }, { value: 'HIBRIDA', label: 'Híbrida' }]}/></div>{modalidade !== 'REMOTA' && <div className="col-md-6"><Select label="Sala" name="sala" value={salaId} onChange={setSalaId} options={atual.salas.map(s => ({ value: s.id, label: `${s.nome} · Bloco ${s.bloco} (${s.capacidade} lugares)` }))} required/></div>}{modalidade !== 'PRESENCIAL' && <div className="col-md-12"><Input label="Link da videoconferência" name="link" value={linkRemoto} onChange={setLinkRemoto} placeholder="https://meet.google.com/..." type="url" required/></div>}</div><div className="section-caption mt-2 mb-2">3. Data e horário</div><div className="row"><div className="col-md-7"><Input label="Início da defesa" name="dataHora" type="datetime-local" value={dataHora} onChange={setDataHora} required/></div><div className="col-md-5"><Select label="Duração" name="duracao" value={duracao} onChange={setDuracao} options={[{ value: 60, label: '60 minutos' }, { value: 90, label: '90 minutos' }, { value: 120, label: '120 minutos' }]}/></div></div>{sugestoes.length > 0 && <div className="soft-panel mb-3"><strong className="small">Horários em comum (disponibilidades cadastradas)</strong><div className="d-flex flex-wrap gap-2 mt-2">{sugestoes.map(t => <button type="button" className="btn btn-sm btn-outline-success" key={t} onClick={() => { const dt = new Date(t); setDataHora(new Date(dt.getTime() - dt.getTimezoneOffset() * 60000).toISOString().slice(0, 16)); }}>{formatDate(t)}</button>)}</div></div>}<Button type="submit" loading={saving} disabled={!vagas.length} className="w-100" icon="send">Enviar solicitação</Button></form></Card></div><div className="col-xl-4"><Card title="Minhas solicitações"><Table data={bancaExistentes} rowKey={b => b.id} columns={[{ label: 'Data / Local', render: b => <div>{formatDate(b.dataHoraInicio)}<small className="d-block text-muted">{b.modalidade === 'REMOTA' ? 'Remota' : atual.salas.find(s => s.id === b.salaId)?.nome}</small></div> }, { label: 'Status', render: b => <Badge status={b.status}>{readable(b.status)}</Badge> }]} emptyMessage="Nenhuma banca solicitada."/></Card><div className="callout">O sistema verifica conflitos de sala em intervalos de tempo sobrepostos, considerando a duração da banca.</div></div></div></>;
}
