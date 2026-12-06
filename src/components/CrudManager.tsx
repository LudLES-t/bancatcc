import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react';
import type { Entidade } from '../models';
import { getError } from '../utils/domain';
import Card from './Card';
import Button from './Button';
import Alert from './Alert';
import Modal from './Modal';
import Table, { type Column } from './Table';
import Loading from './Loading';
export interface CrudManagerProps<T extends Entidade> {
    title: string;
    description: string;
    singular: string;
    empty: Omit<T, 'id'>;
    columns: Column<T>[];
    service: {
        listar: () => Promise<T[]>;
        criar: (item: Omit<T, 'id'>) => Promise<T>;
        atualizar: (id: number, item: Partial<T>) => Promise<T>;
        excluir: (id: number) => Promise<void>;
    };
    renderForm: (data: Omit<T, 'id'>, update: (values: Partial<Omit<T, 'id'>>) => void) => ReactNode;
    validate?: (data: Omit<T, 'id'>, items: T[], editing: number | null) => string;
    canDelete?: (item: T) => string | undefined;
}
export default function CrudManager<T extends Entidade>({ title, description, singular, empty, columns, service, renderForm, validate, canDelete }: CrudManagerProps<T>) {
    const [items, setItems] = useState<T[]>([]);
    const [loading, setLoading] = useState(true);
    const [falha, setFalha] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [open, setOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [editing, setEditing] = useState<number | null>(null);
    const [form, setForm] = useState<Omit<T, 'id'>>(empty);
    const reload = useCallback(async () => { setLoading(true); try {
        setItems(await service.listar());
    }
    catch (e) {
        setFalha(getError(e));
    }
    finally {
        setLoading(false);
    } }, [service]);
    useEffect(() => { void reload(); }, [reload]);
    function abrir(item?: T) { setFalha(''); setEditing(item?.id ?? null); setForm(item ? Object.fromEntries(Object.entries(item).filter(([key]) => key !== 'id')) as Omit<T, 'id'> : empty); setOpen(true); }
    async function salvar(e: FormEvent) { e.preventDefault(); setFalha(''); const problema = validate?.(form, items, editing); if (problema) {
        setFalha(problema);
        return;
    } setSaving(true); try {
        if (editing === null)
            await service.criar(form);
        else
            await service.atualizar(editing, form as Partial<T>);
        setOpen(false);
        setMensagem(`${singular} ${editing === null ? 'cadastrado(a)' : 'atualizado(a)'} com sucesso.`);
        await reload();
    }
    catch (e) {
        setFalha(getError(e));
    }
    finally {
        setSaving(false);
    } }
    async function remover(item: T) { const naoPode = canDelete?.(item); if (naoPode) {
        setFalha(naoPode);
        return;
    } if (!window.confirm(`Excluir ${singular.toLowerCase()} #${item.id}?`))
        return; try {
        await service.excluir(item.id);
        setMensagem('Registro excluído.');
        await reload();
    }
    catch (e) {
        setFalha(getError(e));
    } }
    return <><div className="d-flex flex-wrap gap-3 align-items-center justify-content-between mb-4"><div><h2 className="page-heading mb-1">{title}</h2><p className="page-lead">{description}</p></div><Button icon="plus-lg" onClick={() => abrir()}>Adicionar {singular.toLowerCase()}</Button></div>{mensagem && <Alert variant="success" onClose={() => setMensagem('')}>{mensagem}</Alert>}{falha && !open && <Alert variant="danger" onClose={() => setFalha('')}>{falha}</Alert>}{loading ? <Loading /> : <Card title={`${items.length} registro(s)`}><Table data={items} rowKey={i => i.id} columns={columns} renderActions={i => <><Button size="sm" variant="outline-primary" onClick={() => abrir(i)} icon="pencil">Editar</Button><Button size="sm" variant="outline-danger" onClick={() => void remover(i)} icon="trash">Excluir</Button></>}/></Card>}
 <Modal show={open} title={editing === null ? `Novo(a) ${singular.toLowerCase()}` : `Editar ${singular.toLowerCase()}`} onClose={() => setOpen(false)}><form onSubmit={salvar}>{falha && <Alert variant="danger">{falha}</Alert>}{renderForm(form, p => setForm(x => ({ ...x, ...p })))}<div className="d-flex justify-content-end gap-2 mt-4"><Button variant="outline-secondary" onClick={() => setOpen(false)}>Cancelar</Button><Button loading={saving} type="submit">Salvar</Button></div></form></Modal></>;
}
