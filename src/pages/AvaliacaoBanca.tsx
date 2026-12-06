import type { ChangeEvent } from 'react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import useDados from '../utils/useDados';
import { avaliacaoService, bancaService, tccService } from '../services';
import { notificar } from '../utils/notify';
import type { Banca } from '../models';
import { calcularResultado, formatDate, getError, readable } from '../utils/domain';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import TextArea from '../components/TextArea';
import Table from '../components/Table';
import Loading from '../components/Loading';
import Modal from '../components/Modal';
export default function AvaliacaoBanca() {
    const { usuario } = useAuth();
    const { dados, carregando, erro, atualizar } = useDados();
    const [selecionada, setSelecionada] = useState<Banca | null>(null);
    const [nota, setNota] = useState('');
    const [parecer, setParecer] = useState('');
    const [correcoes, setCorrecoes] = useState(false);
    const [falha, setFalha] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [saving, setSaving] = useState(false);
    if (carregando)
        return <Loading />;
    if (erro || !dados)
        return <Alert variant="danger">{erro || 'Erro ao carregar.'}</Alert>;
    const atual = dados;
    const professor = atual.professores.find(p => p.usuarioId === usuario?.id);
    const meusMembros = atual.membros.filter(m => m.professorId === professor?.id && m.papel !== 'SUPLENTE');
    const bancas = atual.bancas.filter(b => meusMembros.some(m => m.bancaId === b.id));
    const membroAtual = selecionada ? meusMembros.find(m => m.bancaId === selecionada.id) : undefined;
    function abrir(b: Banca) { setSelecionada(b); setNota(''); setParecer(''); setCorrecoes(false); setFalha(''); }
    async function salvar(e: FormEvent) { e.preventDefault(); if (!selecionada || !membroAtual)
        return; setFalha(''); if (!nota.trim() || !Number.isFinite(Number(nota)) || Number(nota) < 0 || Number(nota) > 10 || !parecer.trim()) {
        setFalha('Informe uma nota válida entre 0 e 10 e um parecer.');
        return;
    } if (selecionada.status !== 'CONFIRMADA') {
        setFalha('A avaliação só pode ser feita em bancas confirmadas.');
        return;
    } if (atual.avaliacoes.some(a => a.membroBancaId === membroAtual.id)) {
        setFalha('Você já registrou avaliação para esta banca.');
        return;
    } setSaving(true); try {
        const nova = await avaliacaoService.criar({ membroBancaId: membroAtual.id, nota: Number(nota), parecer: parecer.trim(), exigeCorrecoes: correcoes, registradaEm: new Date().toISOString() });
        const membros = atual.membros.filter(m => m.bancaId === selecionada.id);
        const resultado = calcularResultado(membros, [...atual.avaliacoes, nova]);
        if (resultado) {
            const prazo = resultado.resultado === 'APROVADO_COM_RESSALVAS' ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10) : undefined;
            await bancaService.atualizar(selecionada.id, { status: 'REALIZADA', notaFinal: resultado.nota, resultado: resultado.resultado, prazoCorrecoes: prazo });
            const tcc = atual.tccs.find(t => t.id === selecionada.tccId);
            if (tcc) {
                await tccService.atualizar(tcc.id, { status: resultado.resultado });
                const aluno = atual.alunos.find(a => a.id === tcc.alunoId);
                if (aluno)
                    await notificar(aluno.usuarioId, 'RESULTADO', `Resultado da banca: ${readable(resultado.resultado)}. Nota final: ${resultado.nota.toFixed(2).replace('.', ',')}.`, selecionada.id);
            }
        }
        setMensagem(resultado ? 'Avaliação registrada! Todas as notas titulares foram recebidas; o resultado foi calculado.' : 'Avaliação registrada. Aguardando os demais membros titulares.');
        setSelecionada(null);
        await atualizar();
    }
    catch (e) {
        setFalha(getError(e));
    }
    finally {
        setSaving(false);
    } }
    return <><div className="mb-4"><h2 className="page-heading">Avaliação da banca</h2><p className="page-lead">Registre sua nota, seu parecer e a necessidade de correções.</p></div>{mensagem && <Alert variant="success">{mensagem}</Alert>}{falha && <Alert variant="danger">{falha}</Alert>}
 <Card title="Bancas das quais participo"><Table data={bancas} rowKey={b => b.id} columns={[{ label: 'Defesa', render: b => <div><strong>{atual.tccs.find(t => t.id === b.tccId)?.titulo}</strong><small className="d-block text-muted">{formatDate(b.dataHoraInicio)}</small></div> }, { label: 'Papel', render: b => readable(meusMembros.find(m => m.bancaId === b.id)?.papel || 'AVALIADOR') }, { label: 'Status', render: b => <Badge status={b.status}>{readable(b.status)}</Badge> }, { label: 'Minha avaliação', render: b => atual.avaliacoes.some(a => a.membroBancaId === meusMembros.find(m => m.bancaId === b.id)?.id) ? <Badge variant="success">Registrada</Badge> : <Badge variant="secondary">Pendente</Badge> }, { label: 'Nota final', render: b => b.notaFinal !== undefined ? b.notaFinal.toFixed(2).replace('.', ',') : '—' }]} renderActions={b => <>{b.status === 'CONFIRMADA' && !atual.avaliacoes.some(a => a.membroBancaId === meusMembros.find(m => m.bancaId === b.id)?.id) && <Button size="sm" onClick={() => abrir(b)}>Avaliar</Button>}{b.status === 'REALIZADA' && <Link className="btn btn-outline-primary btn-sm" to={`/ata/${b.id}`}>Gerar ata</Link>}</>}/></Card>
 <Card title="Critérios de cálculo"><div className="small text-muted">A nota final é a média aritmética das notas dos membros titulares (presidente e avaliadores), sem contar suplentes. Média menor que 6,0 reprova; média a partir de 6,0 com exigência de correções gera aprovação com ressalvas; caso contrário, aprovação.</div></Card>
 <Modal show={Boolean(selecionada)} title="Registrar avaliação" onClose={() => setSelecionada(null)}><form onSubmit={salvar}>{falha && <Alert variant="danger">{falha}</Alert>}<p className="small"><strong>TCC:</strong> {atual.tccs.find(t => t.id === selecionada?.tccId)?.titulo}</p><div className="row"><div className="col-md-5"><Input label="Nota atribuída (0 a 10)" name="nota" type="number" value={nota} onChange={setNota} min={0} max={10} step={0.1} required/></div></div><TextArea label="Parecer da avaliação" name="parecer" value={parecer} onChange={setParecer} rows={5} required/><label className="form-check mb-4"><input className="form-check-input" type="checkbox" checked={correcoes} onChange={(e: ChangeEvent<HTMLInputElement>) => setCorrecoes(e.target.checked)}/><span className="form-check-label small">Exigir correções antes da versão final</span></label><div className="d-flex justify-content-end gap-2"><Button variant="outline-secondary" onClick={() => setSelecionada(null)}>Cancelar</Button><Button type="submit" loading={saving}>Registrar avaliação</Button></div></form></Modal></>;
}
