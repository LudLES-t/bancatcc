import { useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import useDados from '../utils/useDados';
import { arquivoService } from '../services';
import type { TipoArquivo } from '../models';
import { getError, readable, formatDate, formatBytes } from '../utils/domain';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import FileInput from '../components/FileInput';
import Select from '../components/Select';
import TextArea from '../components/TextArea';
import Table from '../components/Table';
import Loading from '../components/Loading';
const MAX = 20 * 1024 * 1024;
export default function EnvioPdf() {
    const { id } = useParams();
    const { usuario } = useAuth();
    const { dados, carregando, erro, atualizar } = useDados();
    const [file, setFile] = useState<File | null>(null);
    const [tipo, setTipo] = useState<TipoArquivo>('PRE_BANCA');
    const [observacao, setObservacao] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [falha, setFalha] = useState('');
    const [saving, setSaving] = useState(false);
    if (carregando)
        return <Loading />;
    if (erro || !dados)
        return <Alert variant="danger">{erro || 'Erro ao carregar.'}</Alert>;
    const atual = dados;
    const aluno = atual.alunos.find(a => a.usuarioId === usuario?.id);
    const tcc = atual.tccs.find(t => t.id === Number(id) && t.alunoId === aluno?.id);
    if (!tcc)
        return <Alert variant="danger">TCC não encontrado ou sem permissão de acesso. <Link to="/meus-tccs">Voltar</Link></Alert>;
    const arquivos = atual.arquivos.filter(a => a.tccId === tcc.id).sort((a, b) => b.enviadoEm.localeCompare(a.enviadoEm));
    const errorFile = file && file.size > MAX ? 'Arquivo acima do limite de 20 MB.' : file && !((file.type === 'application/pdf' || file.type === '') && file.name.toLowerCase().endsWith('.pdf')) ? 'Selecione um arquivo PDF válido.' : undefined;
    async function enviar(e: FormEvent) { e.preventDefault(); setFalha(''); setMensagem(''); if (!file) {
        setFalha('Selecione um PDF para enviar.');
        return;
    } if (errorFile) {
        setFalha(errorFile);
        return;
    } setSaving(true); try {
        const versao = Math.max(0, ...arquivos.filter(a => a.tipo === tipo).map(a => a.versao)) + 1;
        await arquivoService.criar({ tccId: tcc!.id, enviadoPor: usuario!.id, tipo, versao, nomeOriginal: file.name, mimeType: 'application/pdf', tamanhoBytes: file.size, caminhoStorage: `metadados://${encodeURIComponent(file.name)}`, enviadoEm: new Date().toISOString(), status: 'PENDENTE', observacao: observacao.trim() });
        setFile(null);
        setObservacao('');
        setMensagem(`Versão ${versao} registrada com sucesso. O professor poderá revisar os metaatual.`);
        await atualizar();
    }
    catch (e) {
        setFalha(getError(e));
    }
    finally {
        setSaving(false);
    } }
    return <><Link className="small text-decoration-none" to="/meus-tccs"><i className="bi bi-arrow-left me-1"/>Voltar aos TCCs</Link><div className="my-4"><h2 className="page-heading">Envio do arquivo de TCC</h2><p className="page-lead">{tcc.titulo}</p></div>{mensagem && <Alert variant="success">{mensagem}</Alert>}{falha && <Alert variant="danger">{falha}</Alert>}
 <div className="row g-3"><div className="col-xl-5"><Card title="Enviar nova versão" subtitle="Validação de formato e tamanho antes do cadastro"><form onSubmit={enviar}><Select label="Tipo de envio" name="tipo" value={tipo} onChange={v => setTipo(v as TipoArquivo)} options={[{ value: 'PRE_BANCA', label: 'Pré-banca' }, { value: 'VERSAO_CORRIGIDA', label: 'Versão corrigida' }, { value: 'VERSAO_FINAL', label: 'Versão final' }]}/><div className="upload-well text-center rounded-3 p-4 mb-3" style={{ border: '2px dashed #c8ddfa', background: '#f7fbff' }}><i className="bi bi-cloud-arrow-up fs-2 text-primary d-block mb-1"/><p className="small text-muted mb-3">Selecione um PDF de até 20 MB</p><FileInput label="Escolher arquivo PDF" accept=".pdf,application/pdf" onChange={setFile} error={errorFile}/>{file && <span className="chip">{file.name} · {formatBytes(file.size)}</span>}</div><TextArea label="Observação para o orientador" name="observacao" value={observacao} onChange={setObservacao} rows={2}/><div className="callout mb-3"><i className="bi bi-info-circle me-2"/><strong>Atenção:</strong> conforme o enunciado, o JSON Server salva apenas os <strong>metadados</strong> do PDF. O arquivo binário não é armazenado nem pode ser aberto depois.</div><Button className="w-100" type="submit" icon="send" loading={saving} disabled={Boolean(errorFile)}>Enviar arquivo</Button></form></Card></div><div className="col-xl-7"><Card title="Histórico de versões" subtitle="Acompanhe a aprovação ou rejeição de cada envio"><Table data={arquivos} rowKey={a => a.id} columns={[{ label: 'Versão', render: a => <span>v{a.versao}<small className="d-block text-muted">{readable(a.tipo)}</small></span> }, { label: 'Arquivo', render: a => <div><i className="bi bi-file-earmark-pdf text-danger me-1"/>{a.nomeOriginal}<small className="d-block text-muted">{formatBytes(a.tamanhoBytes)}</small></div> }, { label: 'Enviado em', render: a => formatDate(a.enviadoEm) }, { label: 'Status', render: a => <Badge status={a.status}>{readable(a.status)}</Badge> }]} emptyMessage="Nenhuma versão enviada."/>{arquivos.some(a => a.observacao) && <div className="soft-panel mt-3 small"><strong>Observações registradas</strong>{arquivos.filter(a => a.observacao).map(a => <div className="mt-2" key={a.id}>v{a.versao}: {a.observacao}</div>)}</div>}</Card></div></div></>;
}
