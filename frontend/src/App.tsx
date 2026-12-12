import { useState, useEffect, type FormEvent } from 'react';
import axios from 'axios';

interface Usuario {
  id: number;
  nome: string;
  email: string;
}

interface Atividade {
  id: number;
  titulo: string;
  descricao: string;
  nivel: string;
  ordem: number;
}

const API_BASE_URL = 'http://localhost:8080/api';

export default function App() {
  const [usuario, setUsuario] = useState<Usuario | null>(() => {
    const salvo = localStorage.getItem('usuario');
    return salvo ? JSON.parse(salvo) : null;
  });

  const [email, setEmail] = useState('aluno@ufpa.br');
  const [senha, setSenha] = useState('123456');
  const [erroLogin, setErroLogin] = useState('');
  const [carregando, setCarregando] = useState(false);

  const [atividades, setAtividades] = useState<Atividade[]>([]);
  const [atividadeSelecionada, setAtividadeSelecionada] = useState<Atividade | null>(null);

  useEffect(() => {
    if (!usuario) return;

    axios
      .get<Atividade[]>(`${API_BASE_URL}/atividades`)
      .then((res) => setAtividades(res.data))
      .catch(() => setErroLogin('Não foi possível carregar as atividades do servidor.'));
  }, [usuario]);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setErroLogin('');
    setCarregando(true);

    try {
      const res = await axios.post<Usuario>(`${API_BASE_URL}/auth/login`, {
        email,
        senha,
      });
      setUsuario(res.data);
      localStorage.setItem('usuario', JSON.stringify(res.data));
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.data?.erro) {
        setErroLogin(err.response.data.erro);
      } else {
        setErroLogin('Erro ao conectar com o servidor.');
      }
    } finally {
      setCarregando(false);
    }
  }

  function handleSair() {
    localStorage.removeItem('usuario');
    setUsuario(null);
    setAtividadeSelecionada(null);
    setAtividades([]);
    setErroLogin('');
  }

  // TELA 1: REALIZAR LOGIN
  if (!usuario) {
    return (
      <div style={styles.container}>
        <div style={styles.cardLogin}>
          <h1 style={styles.titulo}>Engenharia de Software Quest</h1>
          <p style={styles.subtitulo}>Entre para iniciar sua trilha de aprendizagem</p>

          <form onSubmit={handleLogin} style={styles.form}>
            <label style={styles.label}>
              E-mail
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={styles.input}
              />
            </label>

            <label style={styles.label}>
              Senha
              <input
                type="password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                required
                style={styles.input}
              />
            </label>

            {erroLogin && <p style={styles.erro}>{erroLogin}</p>}

            <button type="submit" disabled={carregando} style={styles.botaoPrimario}>
              {carregando ? 'Entrando...' : 'Entrar no Jogo'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // CABEÇALHO COMPARTILHADO (COM SAIR DO JOGO)
  const cabecalho = (
    <header style={styles.header}>
      <div>
        <strong>Olá, {usuario.nome}</strong>
        <span style={styles.emailBadge}>{usuario.email}</span>
      </div>
      <button onClick={handleSair} style={styles.botaoSair}>
        Sair do Jogo
      </button>
    </header>
  );

  // TELA 2: ATIVIDADE SELECIONADA
  if (atividadeSelecionada) {
    return (
      <div style={styles.container}>
        <div style={styles.wrapper}>
          {cabecalho}

          <div style={styles.cardAtividadeAberta}>
            <span style={styles.badgeNivel}>{atividadeSelecionada.nivel}</span>
            <h2 style={styles.tituloAtividade}>{atividadeSelecionada.titulo}</h2>
            <p style={styles.descricao}>{atividadeSelecionada.descricao}</p>

            <div style={styles.areaQuizPlaceholder}>
              <p style={{ margin: 0, color: '#94a3b8' }}>
                Atividade selecionada com sucesso (ID #{atividadeSelecionada.id}). O módulo de
                questões geradas via Ollama será acoplado aqui.
              </p>
            </div>

            <button
              onClick={() => setAtividadeSelecionada(null)}
              style={styles.botaoSecundario}
            >
              ← Voltar para lista de atividades
            </button>
          </div>
        </div>
      </div>
    );
  }

  // TELA 3: SELECIONAR ATIVIDADE
  return (
    <div style={styles.container}>
      <div style={styles.wrapper}>
        {cabecalho}

        <h2 style={{ marginBottom: '0.25rem' }}>Selecione uma Atividade</h2>
        <p style={styles.subtitulo}>Escolha um módulo abaixo para começar</p>

        <div style={styles.listaAtividades}>
          {atividades.map((atividade) => (
            <div key={atividade.id} style={styles.cardAtividade}>
              <div>
                <span style={styles.badgeNivel}>{atividade.nivel}</span>
                <h3 style={styles.tituloCard}>{atividade.titulo}</h3>
                <p style={styles.descricao}>{atividade.descricao}</p>
              </div>
              <button
                onClick={() => setAtividadeSelecionada(atividade)}
                style={styles.botaoPrimario}
              >
                Iniciar
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#0f172a',
    color: '#f8fafc',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '1.5rem',
  },
  wrapper: {
    width: '100%',
    maxWidth: '720px',
  },
  cardLogin: {
    width: '100%',
    maxWidth: '400px',
    backgroundColor: '#1e293b',
    padding: '2rem',
    borderRadius: '12px',
    boxShadow: '0 10px 25px rgba(0,0,0,0.3)',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    padding: '1rem 1.25rem',
    borderRadius: '12px',
    marginBottom: '1.5rem',
  },
  emailBadge: {
    display: 'block',
    fontSize: '0.8rem',
    color: '#94a3b8',
  },
  titulo: {
    fontSize: '1.5rem',
    margin: '0 0 0.5rem 0',
    color: '#38bdf8',
  },
  subtitulo: {
    color: '#94a3b8',
    fontSize: '0.9rem',
    marginTop: 0,
    marginBottom: '1.5rem',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  label: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem',
    fontSize: '0.9rem',
    color: '#cbd5e1',
  },
  input: {
    padding: '0.7rem',
    borderRadius: '8px',
    border: '1px solid #334155',
    backgroundColor: '#0f172a',
    color: '#f8fafc',
    fontSize: '1rem',
  },
  erro: {
    color: '#f87171',
    fontSize: '0.85rem',
    margin: 0,
  },
  listaAtividades: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  cardAtividade: {
    backgroundColor: '#1e293b',
    padding: '1.25rem',
    borderRadius: '12px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '1rem',
    border: '1px solid #334155',
  },
  cardAtividadeAberta: {
    backgroundColor: '#1e293b',
    padding: '2rem',
    borderRadius: '12px',
    border: '1px solid #334155',
  },
  badgeNivel: {
    display: 'inline-block',
    backgroundColor: '#0284c7',
    color: '#fff',
    fontSize: '0.75rem',
    fontWeight: 'bold',
    padding: '0.2rem 0.6rem',
    borderRadius: '999px',
    marginBottom: '0.5rem',
  },
  tituloCard: {
    margin: '0 0 0.35rem 0',
    fontSize: '1.1rem',
  },
  tituloAtividade: {
    margin: '0.25rem 0 0.75rem 0',
    fontSize: '1.5rem',
  },
  descricao: {
    margin: 0,
    color: '#94a3b8',
    fontSize: '0.9rem',
  },
  areaQuizPlaceholder: {
    margin: '1.5rem 0',
    padding: '1.25rem',
    borderRadius: '8px',
    backgroundColor: '#0f172a',
    border: '1px dashed #475569',
  },
  botaoPrimario: {
    backgroundColor: '#22c55e',
    color: '#052e16',
    fontWeight: 'bold',
    border: 'none',
    borderRadius: '8px',
    padding: '0.75rem 1.25rem',
    cursor: 'pointer',
    fontSize: '0.95rem',
    whiteSpace: 'nowrap',
  },
  botaoSecundario: {
    backgroundColor: '#334155',
    color: '#f8fafc',
    border: 'none',
    borderRadius: '8px',
    padding: '0.7rem 1.1rem',
    cursor: 'pointer',
    fontSize: '0.9rem',
  },
  botaoSair: {
    backgroundColor: '#ef4444',
    color: '#fff',
    fontWeight: 'bold',
    border: 'none',
    borderRadius: '8px',
    padding: '0.55rem 1rem',
    cursor: 'pointer',
    fontSize: '0.85rem',
  },
};