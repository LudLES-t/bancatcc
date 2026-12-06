import { notificacaoService } from '../services';
import type { TipoNotificacao } from '../models';
export async function notificar(usuarioId: number, tipo: TipoNotificacao, mensagem: string, bancaId: number | null = null) {
    await notificacaoService.criar({ usuarioId, tipo, mensagem, bancaId, lida: false, enviadaEm: new Date().toISOString() });
}
