import { useCallback, useEffect, useState } from 'react';
import { carregarTudo, type DadosApp } from '../services';
import { getError } from './domain';
export default function useDados() {
    const [dados, setDados] = useState<DadosApp | null>(null);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');
    const atualizar = useCallback(async () => { setCarregando(true); setErro(''); try {
        setDados(await carregarTudo());
    }
    catch (e) {
        setErro(getError(e));
    }
    finally {
        setCarregando(false);
    } }, []);
    useEffect(() => { void atualizar(); }, [atualizar]);
    return { dados, carregando, erro, atualizar, setErro };
}
