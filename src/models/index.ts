export type PerfilUsuario = 'ALUNO' | 'PROFESSOR' | 'COORDENADOR';
export type Titulacao = 'ESPECIALISTA' | 'MESTRE' | 'DOUTOR';
export type StatusTcc = 'EM_ANDAMENTO' | 'APTO_BANCA' | 'AGENDADO' | 'APROVADO' | 'APROVADO_COM_RESSALVAS' | 'REPROVADO' | 'CONCLUIDO';
export type TipoArquivo = 'PRE_BANCA' | 'VERSAO_CORRIGIDA' | 'VERSAO_FINAL';
export type StatusArquivo = 'PENDENTE' | 'APROVADO_ORIENTADOR' | 'REJEITADO' | 'PUBLICADO';
export type ModalidadeBanca = 'PRESENCIAL' | 'REMOTA' | 'HIBRIDA';
export type StatusBanca = 'SOLICITADA' | 'CONFIRMADA' | 'REALIZADA' | 'CANCELADA' | 'REAGENDADA';
export type ResultadoBanca = 'APROVADO' | 'APROVADO_COM_RESSALVAS' | 'REPROVADO';
export type PapelMembro = 'PRESIDENTE' | 'AVALIADOR' | 'SUPLENTE';
export type StatusConvite = 'PENDENTE' | 'ACEITO' | 'RECUSADO';
export type TipoNotificacao = 'CONVITE' | 'AGENDAMENTO' | 'LEMBRETE' | 'ENVIO_ARQUIVO' | 'RESULTADO';
export interface Usuario {
    id: number;
    nome: string;
    email: string;
    senha: string;
    perfil: PerfilUsuario;
    ativo: boolean;
    criadoEm?: string;
}
export interface Curso {
    id: number;
    nome: string;
    codigo: string;
    coordenadorId: number;
}
export interface Aluno {
    id: number;
    usuarioId: number;
    cursoId: number;
    matricula: string;
}
export interface Professor {
    id: number;
    usuarioId: number;
    siape: string;
    titulacao: Titulacao;
    areaAtuacao: string;
    externo: boolean;
    instituicaoOrigem?: string;
}
export interface PeriodoLetivo {
    id: number;
    descricao: string;
    inicioAgendamento: string;
    fimAgendamento: string;
    prazoEnvioPreBanca: string;
    prazoEnvioVersaoFinal: string;
}
export interface Sala {
    id: number;
    nome: string;
    bloco: string;
    capacidade: number;
    possuiProjetor: boolean;
}
export interface DisponibilidadeProfessor {
    id: number;
    professorId: number;
    inicio: string;
    fim: string;
}
export interface Tcc {
    id: number;
    alunoId: number;
    orientadorId: number;
    coorientadorId: number | null;
    periodoId: number;
    titulo: string;
    resumo: string;
    palavrasChave: string;
    status: StatusTcc;
    criadoEm: string;
}
export interface ArquivoTcc {
    id: number;
    tccId: number;
    enviadoPor: number;
    tipo: TipoArquivo;
    versao: number;
    nomeOriginal: string;
    caminhoStorage: string;
    mimeType: string;
    tamanhoBytes: number;
    hashSha256?: string;
    enviadoEm: string;
    status: StatusArquivo;
    observacao?: string;
}
export interface Banca {
    id: number;
    tccId: number;
    salaId: number | null;
    arquivoAvaliadoId: number;
    dataHoraInicio: string;
    duracaoMinutos: number;
    modalidade: ModalidadeBanca;
    linkRemoto?: string;
    status: StatusBanca;
    notaFinal?: number;
    resultado?: ResultadoBanca;
    prazoCorrecoes?: string;
    criadoEm: string;
}
export interface MembroBanca {
    id: number;
    bancaId: number;
    professorId: number;
    papel: PapelMembro;
    statusConvite: StatusConvite;
    respondidoEm?: string;
}
export interface Avaliacao {
    id: number;
    membroBancaId: number;
    nota: number;
    parecer: string;
    exigeCorrecoes: boolean;
    registradaEm: string;
}
export interface AtaBanca {
    id: number;
    bancaId: number;
    caminhoPdf: string;
    geradaEm: string;
    assinada: boolean;
}
export interface Notificacao {
    id: number;
    usuarioId: number;
    bancaId: number | null;
    tipo: TipoNotificacao;
    mensagem: string;
    lida: boolean;
    enviadaEm: string;
}
export type Entidade = {
    id: number;
};
export type NovaBanca = Omit<Banca, 'id' | 'notaFinal' | 'resultado'>;
