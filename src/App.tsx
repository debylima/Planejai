import React, { useState, useEffect } from 'react';
import { 
  Wallet, 
  TrendingUp, 
  History, 
  Sun, 
  Moon, 
  Sparkles, 
  PieChart, 
  Trash2, 
  AlertCircle,
  Loader2,
  Key
} from 'lucide-react';

interface Simulation {
  id: string;
  name: string;
  income: number;
  expenses: number;
  goal: string;
  advice: string;
  date: string;
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [activeTab, setActiveTab] = useState<'simulation' | 'history'>('simulation');

  // Configuração da API Key do Gemini
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('planejai_gemini_key') || '');
  const [showKeyInput, setShowKeyInput] = useState(!apiKey);

  // Form states
  const [name, setName] = useState('');
  const [income, setIncome] = useState('');
  const [expenses, setExpenses] = useState('');
  const [goal, setGoal] = useState('Reserva de Emergência');

  // IA States
  const [loading, setLoading] = useState(false);
  const [currentAdvice, setCurrentAdvice] = useState<string | null>(null);

  // History state
  const [history, setHistory] = useState<Simulation[]>(() => {
    const saved = localStorage.getItem('planejai_history');
    return saved ? JSON.parse(saved) : [];
  });

  // Toggle Theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Salvar histórico no localStorage
  useEffect(() => {
    localStorage.setItem('planejai_history', JSON.stringify(history));
  }, [history]);

  // Salvar API Key
  const handleSaveKey = (key: string) => {
    setApiKey(key);
    localStorage.setItem('planejai_gemini_key', key);
    setShowKeyInput(false);
  };

  const handleGenerateAdvice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKey) {
      alert('Por favor, insira sua chave da API do Gemini para continuar.');
      setShowKeyInput(true);
      return;
    }
    if (!income || !expenses) return;

    setLoading(true);
    setCurrentAdvice(null);

    try {
      const prompt = `
        Você é um Educador Financeiro Inteligente e empático chamado Planej.ai. 
        Analise a situação financeira da pessoa usuária abaixo e forneça um diagnóstico prático, encorajador e estruturado em Markdown:
        - Nome/Perfil: ${name || 'Usuário(a)'}
        - Renda Mensal: R$ ${income}
        - Gastos Mensais Totais: R$ ${expenses}
        - Principal Objetivo Financeiro: ${goal}

        Forneça:
        1. Uma análise breve da saúde financeira atual (sobra/falta?).
        2. Três dicas práticas e acionáveis para alcançar o objetivo "${goal}".
        3. Uma mensagem de incentivo final.
        Seja direto, profissional e use formatação limpa.
      `;

      // Chamada direta utilizando o modelo atualizado gemini-3.6-flash
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }]
            }
          ]
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || 'Erro na requisição da API');
      }

      const adviceText = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Não foi possível gerar o diagnóstico no momento.';
      setCurrentAdvice(adviceText);

      const newSimulation: Simulation = {
        id: Date.now().toString(),
        name: name || 'Anônimo',
        income: parseFloat(income),
        expenses: parseFloat(expenses),
        goal,
        advice: adviceText,
        date: new Date().toLocaleDateString('pt-BR')
      };

      setHistory(prev => [newSimulation, ...prev]);
    } catch (error: any) {
      console.error('Erro ao chamar o Gemini:', error);
      alert('Erro ao conectar com a IA do Gemini: ' + (error.message || 'Verifique se a sua API Key está correta.'));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300 font-sans">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-primary text-primary-foreground rounded-xl shadow-lg shadow-primary/20">
              <Wallet className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">Planej.ai</h1>
              <p className="text-xs text-muted-foreground">Educador Financeiro Inteligente com IA</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button 
              onClick={() => setShowKeyInput(!showKeyInput)}
              className="px-3 py-1.5 text-xs font-medium rounded-lg bg-secondary-button border border-border hover:opacity-80 transition flex items-center space-x-1.5"
            >
              <Key className="w-3.5 h-3.5 text-primary" />
              <span>{apiKey ? 'API Key Configurada' : 'Configurar API Key'}</span>
            </button>

            <button 
              onClick={() => setTheme(prev => prev === 'light' ? 'dark' : 'light')}
              className="p-2.5 rounded-xl bg-secondary-button hover:opacity-80 transition flex items-center justify-center border border-border"
              title="Alternar Tema"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-400" />}
            </button>
          </div>
        </div>
      </header>

      {/* Input de API Key Opcional/Modal */}
      {showKeyInput && (
        <div className="bg-primary/10 border-b border-primary/20 py-3 px-4">
          <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-xs text-foreground">
              <span className="font-semibold">Chave da API do Gemini (Google AI Studio):</span> Insira sua chave gratuita para ativar a IA.
            </div>
            <div className="flex items-center space-x-2 w-full sm:w-auto">
              <input 
                type="password"
                placeholder="Cole sua chave aqui..."
                defaultValue={apiKey}
                id="apiKeyInput"
                className="px-3 py-1.5 text-xs bg-input border border-border rounded-lg w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <button 
                onClick={() => {
                  const val = (document.getElementById('apiKeyInput') as HTMLInputElement).value;
                  handleSaveKey(val);
                }}
                className="px-4 py-1.5 text-xs bg-primary text-primary-foreground font-medium rounded-lg hover:opacity-90 transition whitespace-nowrap"
              >
                Salvar Chave
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Navegação por Abas */}
      <div className="max-w-5xl mx-auto px-4 mt-6">
        <div className="flex space-x-2 border-b border-border pb-2">
          <button
            onClick={() => setActiveTab('simulation')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition ${
              activeTab === 'simulation' 
                ? 'bg-primary text-primary-foreground shadow-md' 
                : 'text-muted-foreground hover:bg-secondary-button'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Simulação & IA</span>
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition ${
              activeTab === 'history' 
                ? 'bg-primary text-primary-foreground shadow-md' 
                : 'text-muted-foreground hover:bg-secondary-button'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Histórico ({history.length})</span>
          </button>
        </div>
      </div>

      {/* Conteúdo Principal */}
      <main className="max-w-5xl mx-auto px-4 py-6">
        {activeTab === 'simulation' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Formulário */}
            <div className="bg-card border border-border p-6 rounded-2xl shadow-sm">
              <h2 className="text-lg font-semibold mb-4 flex items-center space-x-2">
                <Sparkles className="w-5 h-5 text-primary" />
                <span>Dados Financeiros</span>
              </h2>

              <form onSubmit={handleGenerateAdvice} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">Seu Nome / Apelido</label>
                  <input 
                    type="text" 
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Ex: Débora"
                    className="w-full px-3 py-2 bg-input border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">Renda Mensal (R$)</label>
                    <input 
                      type="number" 
                      step="0.01"
                      value={income}
                      onChange={e => setIncome(e.target.value)}
                      placeholder="3500.00"
                      required
                      className="w-full px-3 py-2 bg-input border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">Gastos Totais (R$)</label>
                    <input 
                      type="number" 
                      step="0.01"
                      value={expenses}
                      onChange={e => setExpenses(e.target.value)}
                      placeholder="2200.00"
                      required
                      className="w-full px-3 py-2 bg-input border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">Principal Objetivo Financeiro</label>
                  <select 
                    value={goal}
                    onChange={e => setGoal(e.target.value)}
                    className="w-full px-3 py-2 bg-input border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                  >
                    <option value="Reserva de Emergência">Reserva de Emergência</option>
                    <option value="Quitar Dívidas">Quitar Dívidas</option>
                    <option value="Comprar uma Casa / Carro">Comprar uma Casa / Carro</option>
                    <option value="Investir para o Futuro">Investir para o Futuro</option>
                    <option value="Planejar Viagem">Planejar Viagem</option>
                  </select>
                </div>

                <button 
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-primary text-primary-foreground font-medium rounded-xl hover:opacity-90 transition shadow-lg shadow-primary/20 flex items-center justify-center space-x-2 mt-2 disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Gerando Diagnóstico com IA...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Gerar Diagnóstico Inteligente</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Resultado da IA */}
            <div className="bg-card border border-border p-6 rounded-2xl shadow-sm flex flex-col justify-between">
              <div>
                <h2 className="text-lg font-semibold mb-4 flex items-center space-x-2">
                  <PieChart className="w-5 h-5 text-primary" />
                  <span>Diagnóstico do Educador IA</span>
                </h2>

                {loading ? (
                  <div className="h-64 flex flex-col items-center justify-center text-center p-6 text-muted-foreground space-y-3">
                    <Loader2 className="w-10 h-10 animate-spin text-primary" />
                    <p className="text-sm font-medium">Analisando suas finanças e preparando conselhos personalizados...</p>
                  </div>
                ) : currentAdvice ? (
                  <div className="space-y-4 max-h-[420px] overflow-y-auto pr-2 text-sm leading-relaxed whitespace-pre-line bg-secondary-button/40 p-4 rounded-xl border border-border">
                    {currentAdvice}
                  </div>
                ) : (
                  <div className="h-64 flex flex-col items-center justify-center text-center p-6 text-muted-foreground">
                    <AlertCircle className="w-10 h-10 mb-2 opacity-40 text-primary" />
                    <p className="text-sm">Preencha seus dados ao lado e clique em gerar para receber sua consultoria financeira personalizada via Gemini.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Histórico */
          <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
            <h2 className="text-lg font-semibold mb-4 flex items-center space-x-2">
              <History className="w-5 h-5 text-primary" />
              <span>Histórico de Consultorias</span>
            </h2>

            {history.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <p className="text-sm">Nenhuma simulação salva no histórico ainda.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {history.map(item => (
                  <div key={item.id} className="p-4 bg-secondary-button/40 border border-border rounded-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <h4 className="font-semibold text-sm">{item.name}</h4>
                        <span className="px-2 py-0.5 bg-primary/10 text-primary text-[10px] rounded-full font-medium">
                          {item.goal}
                        </span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="text-xs text-muted-foreground">{item.date}</span>
                        <button 
                          onClick={() => handleDelete(item.id)}
                          className="p-1.5 text-muted-foreground hover:text-red-500 transition rounded-lg hover:bg-red-500/10"
                          title="Excluir item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Renda: R$ {item.income.toFixed(2)} | Gastos: R$ {item.expenses.toFixed(2)}
                    </p>
                    <div className="text-xs bg-card p-3 rounded-lg border border-border mt-2 line-clamp-3 text-muted-foreground">
                      {item.advice}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}