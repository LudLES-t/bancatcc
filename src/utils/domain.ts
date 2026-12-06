import type { Avaliacao, Banca, MembroBanca, ResultadoBanca } from '../models';
export const formatDate = (value?: string) => value ? new Date(value).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';
export const formatDay = (value?: string) => value ? new Date(`${value.substring(0, 10)}T12:00:00`).toLocaleDateString('pt-BR') : '—';
export const formatBytes = (value: number) => value >= 1024 * 1024 ? `${(value / 1024 / 1024).toFixed(2)} MB` : `${Math.round(value / 1024)} KB`;
export const readable = (value: string) => value.replaceAll('_', ' ').toLowerCase().replace(/(^|\s)\S/g, v => v.toUpperCase());
export function conflitoSala(proposta: Pick<Banca, 'salaId' | 'dataHoraInicio' | 'duracaoMinutos'>, bancas: Banca[], ignorarId?: number): boolean {
    if (proposta.salaId === null)
        return false;
    const inicio = new Date(proposta.dataHoraInicio).getTime();
    const fim = inicio + proposta.duracaoMinutos * 60000;
    return bancas.some(b => b.id !== ignorarId && b.salaId === proposta.salaId && !['CANCELADA', 'REALIZADA'].includes(b.status) &&
        inicio < new Date(b.dataHoraInicio).getTime() + b.duracaoMinutos * 60000 && fim > new Date(b.dataHoraInicio).getTime());
}
export function calcularResultado(membros: MembroBanca[], avaliacoes: Avaliacao[]): {
    nota: number;
    resultado: ResultadoBanca;
} | null {
    const titulares = membros.filter(m => m.papel !== 'SUPLENTE');
    if (!titulares.length)
        return null;
    const registradas = titulares.map(m => avaliacoes.find(a => a.membroBancaId === m.id));
    if (registradas.some(a => !a))
        return null;
    const validas = registradas.filter((a): a is Avaliacao => Boolean(a));
    const nota = Number((validas.reduce((s, a) => s + a.nota, 0) / validas.length).toFixed(2));
    const resultado: ResultadoBanca = nota < 6 ? 'REPROVADO' : validas.some(a => a.exigeCorrecoes) ? 'APROVADO_COM_RESSALVAS' : 'APROVADO';
    return { nota, resultado };
}
export const isoLocal = (value: string) => new Date(value).toISOString();
export const toLocalInput = (value: string) => {
    const d = new Date(value);
    const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 16);
};
export const futureDay = (days: number) => { const d = new Date(); d.setDate(d.getDate() + days); return d.toISOString().slice(0, 10); };
export const getError = (error: unknown) => error instanceof Error ? error.message : 'Ocorreu um erro inesperado.';
