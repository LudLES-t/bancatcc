import type { ReactNode } from 'react';
export interface Column<T> {
    label: string;
    render: (item: T) => ReactNode;
    className?: string;
}
export interface TableProps<T> {
    columns: Column<T>[];
    data: T[];
    renderActions?: (item: T) => ReactNode;
    emptyMessage?: string;
    rowKey?: (item: T) => string | number;
}
export default function Table<T>({ columns, data, renderActions, emptyMessage = 'Nenhum registro encontrado.', rowKey }: TableProps<T>) { return <div className="table-responsive"><table className="table table-hover align-middle"><thead><tr>{columns.map(c => <th key={c.label} className={c.className}>{c.label}</th>)}{renderActions && <th>Ações</th>}</tr></thead><tbody>{data.map((item, i) => <tr key={rowKey ? rowKey(item) : i}>{columns.map(c => <td key={c.label}>{c.render(item)}</td>)}{renderActions && <td><div className="d-flex gap-2 flex-wrap">{renderActions(item)}</div></td>}</tr>)}{!data.length && <tr><td colSpan={columns.length + (renderActions ? 1 : 0)} className="text-center py-4 text-muted">{emptyMessage}</td></tr>}</tbody></table></div>; }
