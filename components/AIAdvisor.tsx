import React, { useState } from 'react';
import { Sparkles, RefreshCw, AlertCircle } from 'lucide-react';
import { analyzeConsortium } from '../services/geminiService';
import { SimulationState, CalculationResult } from '../types';

interface AIAdvisorProps {
  state: SimulationState;
  result: CalculationResult;
}

export const AIAdvisor: React.FC<AIAdvisorProps> = ({ state, result }) => {
  const [advice, setAdvice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    setLoading(true);
    setError(null);
    try {
      const analysis = await analyzeConsortium(state, result);
      setAdvice(analysis);
    } catch (err) {
      setError("Não foi possível gerar a análise. Verifique sua chave de API ou tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-6 rounded-2xl border border-indigo-100">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-indigo-900 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-indigo-600" />
          IA Advisor Financeiro
        </h3>
        {!advice && !loading && (
          <button
            onClick={handleAnalyze}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
          >
            Analisar Cenário
          </button>
        )}
        {advice && !loading && (
           <button
           onClick={handleAnalyze}
           className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1"
         >
           <RefreshCw size={12} /> Atualizar
         </button>
        )}
      </div>

      {loading && (
        <div className="flex flex-col items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mb-3"></div>
          <p className="text-indigo-600 text-sm animate-pulse">Consultando o Gemini AI...</p>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-3 p-4 bg-red-50 text-red-700 rounded-xl text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          {error}
        </div>
      )}

      {advice && !loading && !error && (
        <div className="prose prose-sm prose-indigo max-w-none">
          <div className="text-slate-700 leading-relaxed whitespace-pre-wrap font-medium">
            {advice}
          </div>
          <div className="mt-4 pt-4 border-t border-indigo-100 text-xs text-indigo-400">
            *Análise gerada por Inteligência Artificial. Consulte um especialista humano antes de fechar negócio.
          </div>
        </div>
      )}
      
      {!advice && !loading && !error && (
        <p className="text-sm text-indigo-600/70">
          Clique em "Analisar Cenário" para receber um parecer inteligente sobre esta simulação, comparando com taxas de mercado e indicando pontos de atenção.
        </p>
      )}
    </div>
  );
};