import { resource, request } from './api';
import type { Usuario, Aluno, Professor, Curso, PeriodoLetivo, Sala, DisponibilidadeProfessor, Tcc, ArquivoTcc, Banca, MembroBanca, Avaliacao, Notificacao, AtaBanca } from '../models';
export const usuarioService = { ...resource<Usuario>('usuarios'), autenticar: async (email: string, senha: string) => {
        const usuarios = await request<Usuario[]>(`/usuarios?email=${encodeURIComponent(email.trim())}&senha=${encodeURIComponent(senha)}`);
        return usuarios.find(u => u.ativo) || null;
    } };
export const alunoService = resource<Aluno>('alunos');
export const professorService = resource<Professor>('professores');
export const cursoService = resource<Curso>('cursos');
export const periodoService = resource<PeriodoLetivo>('periodos');
export const salaService = resource<Sala>('salas');
export const disponibilidadeService = resource<DisponibilidadeProfessor>('disponibilidades');
export const tccService = resource<Tcc>('tccs');
export const arquivoService = resource<ArquivoTcc>('arquivos');
export const bancaService = resource<Banca>('bancas');
export const membroService = resource<MembroBanca>('membrosBanca');
export const avaliacaoService = resource<Avaliacao>('avaliacoes');
export const notificacaoService = resource<Notificacao>('notificacoes');
export const ataService = resource<AtaBanca>('atas');
export const carregarTudo = async () => {
    const [usuarios, alunos, professores, cursos, periodos, salas, disponibilidades, tccs, arquivos, bancas, membros, avaliacoes, notificacoes] = await Promise.all([
        usuarioService.listar(), alunoService.listar(), professorService.listar(), cursoService.listar(), periodoService.listar(), salaService.listar(), disponibilidadeService.listar(), tccService.listar(), arquivoService.listar(), bancaService.listar(), membroService.listar(), avaliacaoService.listar(), notificacaoService.listar()
    ]);
    return { usuarios, alunos, professores, cursos, periodos, salas, disponibilidades, tccs, arquivos, bancas, membros, avaliacoes, notificacoes };
};
export type DadosApp = Awaited<ReturnType<typeof carregarTudo>>;
