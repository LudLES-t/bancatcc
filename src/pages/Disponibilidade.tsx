import { useState, type FormEvent } from 'react';
import useDados from '../utils/useDados';
import { useAuth } from '../context/AuthContext';
import { disponibilidadeService } from '../services';
import Alert from '../components/Alert';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import Table from '../components/Table';
import Loading from '../components/Loading';
import { formatDate, getError } from '../utils/domain';
export default function Disponibilidade() {
    const { usuario } = useAuth();
    const { dados, carregando, erro, atualizar } = useDados();
    const [inicio, setInicio] = useState('');
    const [fim, setFim] = useState('');
    const [falha, setFalha] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [saving, setSaving] = useState(false);
    if (carregando)
        return <Loading />;
    if (erro || !dados)
        return <Alert variant="danger">{erro || 'Erro ao carregar.'}</Alert>;
    const prof = dados.professores.find(p => p.usuarioId === usuario?.id);
    const itens = dados.disponibilidades.filter(x => x.professorId === prof?.id).sort((a, b) => a.inicio.localeCompare(b.inicio));
    async function adicionar(e: FormEvent) { e.preventDefault(); setFalha(''); if (!prof)
        return; const i = Date.parse(inicio), f = Date.parse(fim); if (!Number.isFinite(i) || !Number.isFinite(f) || i >= f) {
        setFalha('Informe um intervalo válido: o fim deve ser posterior ao início.');
        return;
    } if (itens.some(x => i < Date.parse(x.fim) && f > Date.parse(x.inicio))) {
        setFalha('Este intervalo se sobrepõe a uma disponibilidade já cadastrada.');
        return;
    } setSaving(true); try {
        await disponibilidadeService.criar({ professorId: prof.id, inicio: new Date(inicio).toISOString(), fim: new Date(fim).toISOString() });
        setInicio('');
        setFim('');
        setMensagem('Disponibilidade cadastrada.');
        await atualizar();
    }
    catch (e) {
        setFalha(getError(e));
    }
    finally {
        setSaving(false);
    } }
    async function remover(id: number) { if (!window.confirm('Remover este intervalo?'))
        return; try {
        await disponibilidadeService.excluir(id);
        await atualizar();
    }
    catch (e) {
        setFalha(getError(e));
    } }
    return <><div className="mb-4"><h2 className="page-heading">Minha disponibilidade</h2><p className="page-lead">Cadastre horários livres para participação em bancas.</p></div>{falha && <Alert variant="danger">{falha}</Alert>}{mensagem && <Alert variant="success">{mensagem}</Alert>}<div className="row g-3"><div className="col-xl-5"><Card title="Novo intervalo"><form onSubmit={adicionar}><Input label="Início" name="inicio" type="datetime-local" value={inicio} onChange={setInicio} required/><Input label="Fim" name="fim" type="datetime-local" value={fim} onChange={setFim} required/><Button type="submit" icon="plus" loading={saving}>Adicionar disponibilidade</Button></form></Card></div><div className="col-xl-7"><Card title="Intervalos cadastrados"><Table data={itens} rowKey={d => d.id} columns={[{ label: 'Início', render: d => formatDate(d.inicio) }, { label: 'Fim', render: d => formatDate(d.fim) }]} renderActions={d => <Button size="sm" variant="outline-danger" icon="trash" onClick={() => void remover(d.id)}>Excluir</Button>}/></Card></div></div></>;
}
