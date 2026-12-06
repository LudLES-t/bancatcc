import { createContext, useContext, useState, type ReactNode } from 'react';
import type { Usuario } from '../models';
import { usuarioService } from '../services';
interface AuthState {
    usuario: Usuario | null;
    entrar: (email: string, senha: string) => Promise<boolean>;
    sair: () => void;
}
const AuthContext = createContext<AuthState | null>(null);
function lerSessao(): Usuario | null {
    try {
        const s = sessionStorage.getItem('bancatcc.usuario');
        return s ? JSON.parse(s) as Usuario : null;
    }
    catch {
        return null;
    }
}
export function AuthProvider({ children }: {
    children: ReactNode;
}) {
    const [usuario, setUsuario] = useState<Usuario | null>(lerSessao);
    async function entrar(email: string, senha: string) {
        const encontrado = await usuarioService.autenticar(email, senha);
        if (!encontrado)
            return false;
        setUsuario(encontrado);
        sessionStorage.setItem('bancatcc.usuario', JSON.stringify(encontrado));
        return true;
    }
    function sair() { setUsuario(null); sessionStorage.removeItem('bancatcc.usuario'); }
    return <AuthContext.Provider value={{ usuario, entrar, sair }}>{children}</AuthContext.Provider>;
}
export function useAuth() { const v = useContext(AuthContext); if (!v)
    throw new Error('AuthProvider não encontrado'); return v; }
