import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import Input from '../components/Input';
import Alert from '../components/Alert';
import { useAuth } from '../context/AuthContext';
import { getError } from '../utils/domain';
export default function Login() {
    const { usuario, entrar } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState('mariana@univ.edu.br');
    const [senha, setSenha] = useState('123');
    const [erro, setErro] = useState('');
    const [loading, setLoading] = useState(false);
    if (usuario)
        return <Navigate to="/" replace/>;
    async function enviar(e: FormEvent) { e.preventDefault(); setErro(''); setLoading(true); try {
        if (await entrar(email, senha))
            navigate('/');
        else
            setErro('E-mail ou senha inválidos. Verifique os dados e tente novamente.');
    }
    catch (e) {
        setErro(getError(e));
    }
    finally {
        setLoading(false);
    } }
    return <div className="login-container"><div className="login-left"><div className="login-intro"><i className="bi bi-mortarboard-fill"/><h1>BancaTCC</h1><p>Agende sua banca de TCC, envie o PDF e acompanhe a avaliação em um só lugar.</p><div className="login-feature"><i className="bi bi-check2-circle"/>Envio e aprovação de PDFs</div><div className="login-feature"><i className="bi bi-check2-circle"/>Agendamento sem conflitos de sala</div><div className="login-feature"><i className="bi bi-check2-circle"/>Avaliação e resultado digital</div></div></div><div className="login-right"><div className="login-card"><div className="text-primary small fw-semibold mb-2">ACESSO À PLATAFORMA</div><h2>Bem-vindo(a)!</h2><p className="text-muted small mb-4">Entre com seu e-mail institucional.</p>{erro && <Alert variant="danger">{erro}</Alert>}<form onSubmit={enviar}><Input label="E-mail" name="email" type="email" value={email} onChange={setEmail} required/><Input label="Senha" name="senha" type="password" value={senha} onChange={setSenha} required/><Button type="submit" className="w-100 mt-2" loading={loading}>Entrar</Button></form><div className="login-test"><strong>Contas para demonstração</strong><p className="mb-2">Senha para todas: <code>123</code>. Clique para preencher:</p><div className="d-flex gap-2 flex-wrap">{[['Aluno', 'mariana@univ.edu.br'], ['Professor', 'carlos@univ.edu.br'], ['Coordenador', 'helena@univ.edu.br']].map(([label, mail]) => <button key={mail} className="btn btn-sm btn-outline-primary" onClick={() => { setEmail(mail); setSenha('123'); }}>{label}</button>)}</div><div className="mt-2">Autenticação simulada com JSON Server, apenas para uso acadêmico.</div></div></div></div></div>;
}
