import { useState } from 'react';
import useDados from '../utils/useDados';
import { useAuth } from '../context/AuthContext';
import { arquivoService, tccService } from '../services';
import { notificar } from '../utils/notify';
import type { ArquivoTcc } from '../models';
import { getError, readable, formatDate } from '../utils/domain';
import Card from '../components/Card';
import Table from '../components/Table';
import Badge from '../components/Badge';
import Button from '../components/Button';
import TextArea from '../components/TextArea';
import Alert from '../components/Alert';
import Loading from '../components/Loading';
import Modal from '../components/Modal';
export default function RevisaoPdf() {
    const { usuario } = useAuth();
    const { dados, carregando, erro, atualizar } = useDados();
    const [selecionado, setSelecionado] = useState<ArquivoTcc | null>(null);
    const [observacao, setObservacao] = useState('');
    const [saving, setSaving] = useState(false);
    const [mensagem, setMensagem] = useState('');
    const [falha, setFalha] = useState('');
    if (carregando)
        return <Loading />;
    if (erro || !dados)
        return <Alert variant="danger">{erro || 'Erro ao carregar.'}</Alert>;
    const atual = dados;
    const prof = atual.professores.find(p => p.usuarioId === usuario?.id);
    const tccs = atual.tccs.filter(t => t.orientadorId === prof?.id);
    const arquivos = atual.arquivos.filter(a => tccs.some(t => t.id === a.tccId)).sort((a, b) => b.enviadoEm.localeCompare(a.enviadoEm));
    async function revisar(status: 'APROVADO_ORIENTADOR' | 'REJEITADO') { if (!selecionado)
        return; setFalha(''); setSaving(true); try {
        await arquivoService.atualizar(selecionado.id, { status, observacao: observacao.trim() });
        const tcc = tccs.find(t => t.id === selecionado.tccId);
        if (tcc && status === 'APROVADO_ORIENTADOR' && selecionado.tipo === 'PRE_BANCA')
            await tccService.atualizar(tcc.id, { status: 'APTO_BANCA' });
        if (tcc) {
            const aluno = atual.alunos.find(a => a.id === tcc.alunoId);
            if (aluno)
                await notificar(aluno.usuarioId, 'ENVIO_ARQUIVO', `Seu PDF (${selecionado.nomeOriginal}) foi ${status === 'REJEITADO' ? 'rejeitado' : 'aprovado'} pelo orientador.`);
        }
        setSelecionado(null);
        setMensagem('Revisão registrada com sucesso.');
        await atualizar();
    }
    catch (e) {
        setFalha(getError(e));
    }
    finally {
        setSaving(false);
    } }
    return <><div className="mb-4"><h2 className="page-heading">Revisão de PDFs</h2><p className="page-lead">Aprove ou rejeite as versões enviadas pelos seus orientandos.</p></div>{mensagem && <Alert variant="success">{mensagem}</Alert>}{falha && <Alert variant="danger">{falha}</Alert>}
 <Card title="Arquivos dos orientandos" subtitle={`${arquivos.filter(a => a.status === 'PENDENTE').length} arquivo(s) aguardando revisão`}><Table data={arquivos} rowKey={a => a.id} columns={[{ label: 'Trabalho', render: a => <div><strong>{tccs.find(t => t.id === a.tccId)?.titulo}</strong><small className="d-block text-muted">{atual.usuarios.find(u => u.id === atual.alunos.find(x => x.id === tccs.find(t => t.id === a.tccId)?.alunoId)?.usuarioId)?.nome}</small></div> }, { label: 'Arquivo', render: a => <><i className="bi bi-file-earmark-pdf text-danger me-1"/>{a.nomeOriginal}<small className="d-block text-muted">v{a.versao} · {readable(a.tipo)}</small></> }, { label: 'Envio', render: a => formatDate(a.enviadoEm) }, { label: 'Status', render: a => <Badge status={a.status}>{readable(a.status)}</Badge> }]} renderActions={a => a.status === 'PENDENTE' ? <Button size="sm" onClick={() => { setSelecionado(a); setObservacao(a.observacao || ''); }}>Revisar</Button> : <small className="text-muted">Concluído</small>}/></Card>
 <Modal show={Boolean(selecionado)} title="Revisar versão do PDF" onClose={() => setSelecionado(null)}><p className="small"><strong>Arquivo:</strong> {selecionado?.nomeOriginal}</p><div className="callout mb-3">Os PDFs não são armazenados pelo JSON Server. Esta é uma revisão acadêmica simulada dos metadados do envio.</div><TextArea label="Parecer / observação" name="parecer" value={observacao} onChange={setObservacao} rows={4}/><div className="d-flex justify-content-end flex-wrap gap-2"><Button variant="outline-secondary" onClick={() => setSelecionado(null)}>Cancelar</Button><Button variant="danger" loading={saving} onClick={() => void revisar('REJEITADO')}>Rejeitar</Button><Button variant="success" loading={saving} onClick={() => void revisar('APROVADO_ORIENTADOR')}>Aprovar versão</Button></div></Modal></>;
}
