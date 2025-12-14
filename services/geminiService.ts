import { GoogleGenAI } from "@google/genai";
import { SimulationState, CalculationResult } from "../types";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found");
  }
  return new GoogleGenAI({ apiKey });
};

export const analyzeConsortium = async (
  state: SimulationState,
  result: CalculationResult
): Promise<string> => {
  try {
    const ai = getClient();
    
    // Formatting numbers for the prompt
    const formatCurrency = (val: number) => 
      new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

    const hasBid = result.bidValueTotal > 0;
    const hasInsurance = result.totalInsurance > 0;
    const hasAnticipation = (state.adminFeeAnticipationPercent || 0) > 0;

    const prompt = `
      Atue como um consultor financeiro especialista em consórcios no Brasil.
      Analise a seguinte simulação de consórcio para um ${state.type}:
      
      DADOS GERAIS:
      - Valor da Carta (Crédito Original): ${formatCurrency(state.creditValue)}
      - Prazo Original: ${state.months} meses
      - Taxa Admin + Fundo Reserva: ${(state.adminFeePercent + state.reserveFundPercent).toFixed(2)}%
      ${hasInsurance ? `- Seguro Prestamista: ${state.insuranceMonthlyPercent}%/mês (Total: ${formatCurrency(result.totalInsurance)})` : '- Sem seguro configurado.'}
      - Total a Pagar: ${formatCurrency(result.totalPaid)}
      
      ESTRUTURA DE PAGAMENTO:
      - Primeira Parcela: ${formatCurrency(result.monthlyInstallment)} ${hasAnticipation ? `(Inclui antecipação de ${state.adminFeeAnticipationPercent}% da taxa)` : ''}
      ${hasAnticipation ? `- Demais Parcelas (2-${state.months}): ${formatCurrency(result.standardMonthlyInstallment)}` : ''}

      CENÁRIO DE LANCE (Se houver):
      ${hasBid ? `
      - Lance Livre (Do bolso): ${formatCurrency(state.freeBidValue)}
      - Lance Embutido (% da carta): ${state.embeddedBidPercent}% (${formatCurrency(result.embeddedBidValue)})
      - Lance Total: ${formatCurrency(result.bidValueTotal)}
      - Crédito Líquido (Disponível para compra): ${formatCurrency(result.netCredit)}
      
      OPÇÕES DE AMORTIZAÇÃO APÓS CONTEMPLAÇÃO:
      1. Reduzir Parcela: Nova parcela aprox. ${formatCurrency(result.scenarioReduceInstallment.newInstallment)} (mantendo prazo).
      2. Reduzir Prazo: Novo prazo aprox. ${result.scenarioReduceTerm.newMonths} meses (mantendo parcela normal).
      ` : '- Nenhum lance simulado (apenas sorteio).'}
      
      Forneça uma análise concisa (máximo 3 parágrafos) abordando:
      1. Custo-benefício: O custo total (taxas${hasInsurance ? ' + seguro' : ''}) é competitivo?
      2. Estratégia de Pagamento: ${hasAnticipation ? 'Comente sobre a vantagem de antecipar a taxa.' : ''}
      3. Estratégia de Lance: ${hasBid ? 'Analise as duas opções de amortização (reduzir parcela vs reduzir prazo) e sugira qual pode ser melhor para o fluxo de caixa.' : 'Sem lance, o cliente depende da sorte. Vale a pena guardar dinheiro para um lance?'}
      ${hasInsurance ? '4. Seguro: Breve comentário sobre a segurança.' : ''}
      
      Use formatação Markdown (negrito) para destacar pontos chave.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 } // Fast response needed
      }
    });

    return response.text || "Não foi possível gerar uma análise no momento.";

  } catch (error) {
    console.error("Error analyzing consortium:", error);
    throw new Error("Falha ao conectar com o assistente inteligente.");
  }
};