import { useAuth } from '../context/AuthContext';
import useDados from '../utils/useDados';
import { notificacaoService } from '../services';
import { formatDate, getError, readable } from '../utils/domain';
import Alert from '../components/Alert';
import Button from '../components/Button';
import Card from '../components/Card';
import Loading from '../components/Loading';
export default function Notificacoes() { const { usuario } = useAuth(); const { dados, carregando, erro, atualizar, setErro } = useDados(); if (carregando)
    return <Loading />; if (erro || !dados)
    return <Alert variant="danger">{erro || 'Erro ao carregar.'}</Alert>; const notificacoes = dados.notificacoes.filter(n => n.usuarioId === usuario?.id).sort((a, b) => b.enviadaEm.localeCompare(a.enviadaEm)); async function marcar(id: number) { try {
    await notificacaoService.atualizar(id, { lida: true });
    await atualizar();
}
catch (e) {
    setErro(getError(e));
} } return <><div className="mb-4"><h2 className="page-heading">Notificações</h2><p className="page-lead">Atualizações de PDFs, convites, agendamentos e resultados.</p></div><Card title={`${notificacoes.filter(n => !n.lida).length} não lidas`}>{notificacoes.length ? notificacoes.map(n => <div className="notice-item" key={n.id}><span className="mini-dot" style={{ background: n.lida ? '#c8d2e0' : '#2483eb' }}/><div className="flex-grow-1"><div className="small fw-semibold text-primary mb-1">{readable(n.tipo)}</div><div>{n.mensagem}</div><small className="text-muted">{formatDate(n.enviadaEm)}</small></div>{!n.lida && <Button size="sm" variant="outline-primary" onClick={() => void marcar(n.id)}>Marcar como lida</Button>}</div>) : <div className="empty-state"><i className="bi bi-bell-slash"/>Nenhuma notificação para este usuário.</div>}</Card></>; }
