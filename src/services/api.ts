import type { Entidade } from '../models';
const BASE_URL = import.meta.env.VITE_API_URL || '/api';
export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
    let response: Response;
    try {
        response = await fetch(`${BASE_URL}${path}`, { ...options, headers: { 'Content-Type': 'application/json', ...options.headers } });
    }
    catch {
        throw new Error('Não foi possível acessar a API. Inicie o JSON Server com npm run api (porta 3001).');
    }
    if (!response.ok) {
        const detail = await response.text().catch(() => '');
        throw new Error(`Erro ${response.status}: ${detail.slice(0, 140) || 'falha ao acessar o servidor'}`);
    }
    if (response.status === 204 || options.method === 'DELETE')
        return undefined as T;
    return response.json() as Promise<T>;
}
export function resource<T extends Entidade>(endpoint: string) {
    return {
        listar: () => request<T[]>(`/${endpoint}`),
        buscarPorId: (id: number) => request<T>(`/${endpoint}/${id}`),
        criar: (dados: Omit<T, 'id'>) => request<T>(`/${endpoint}`, { method: 'POST', body: JSON.stringify(dados) }),
        atualizar: (id: number, dados: Partial<T>) => request<T>(`/${endpoint}/${id}`, { method: 'PATCH', body: JSON.stringify(dados) }),
        excluir: (id: number) => request<void>(`/${endpoint}/${id}`, { method: 'DELETE' })
    };
}
