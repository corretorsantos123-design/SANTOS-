import React from 'react';
import { CalculationResult, SimulationState } from '../types';
import { Calculator, Wallet, TrendingUp, Download, ArrowRightCircle, User, Phone, BadgeCheck, Building2, AlertCircle } from 'lucide-react';
import { jsPDF } from 'jspdf';

interface ResultsDisplayProps {
  result: CalculationResult;
  state: SimulationState;
}

export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ result, state }) => {
  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  const hasBid = result.bidValueTotal > 0;
  const hasInsurance = result.totalInsurance > 0;
  const hasAnticipation = (state.adminFeeAnticipationPercent || 0) > 0;

  const generatePDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;

    const printRight = (text: string, y: number) => {
      const textWidth = doc.getTextWidth(text);
      doc.text(text, pageWidth - margin - textWidth, y);
    };

    // --- Header (Clean Style) ---
    // No colored background rect anymore
    
    // Logo / Company Name
    doc.setTextColor(15, 23, 42); // Slate-900
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text(state.companyName || "Simulação de Consórcio", margin, 25);
    
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139); // Slate-500
    doc.text("PROPOSTA COMERCIAL", margin, 32);

    doc.text(new Date().toLocaleDateString('pt-BR'), pageWidth - margin - 20, 25);
    
    // Attempt to add logo image if available in a safe way
    if (state.logoUrl) {
       try {
         // Placeholder logic for logo if needed, but keeping text priority
       } catch(e) {}
    }

    // Initial Y position
    let y = 50;

    // Contact Info Box in PDF
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(margin, y - 5, pageWidth - (margin * 2), 25, 3, 3, 'FD');
    
    doc.setTextColor(71, 85, 105);
    doc.setFontSize(9);
    doc.text("PREPARADO PARA:", margin + 5, y + 5);
    doc.text("CONSULTOR:", pageWidth / 2 + 5, y + 5);
    
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text(state.clientName || "Cliente Interessado", margin + 5, y + 12);
    doc.text(state.consultantName || "Especialista em Consórcio", pageWidth / 2 + 5, y + 12);
    
    if(state.consultantPhone) {
        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.text(state.consultantPhone, pageWidth / 2 + 5, y + 17);
    }

    y += 35;

    // Params
    doc.setTextColor(51, 65, 85);
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Detalhes do Plano", margin, y);
    y += 10;
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y, pageWidth - margin, y);

    y += 15;
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    
    const leftCol = margin;
    const rightCol = pageWidth / 2 + 10;
    
    const drawRow = (label: string, value: string, yPos: number, col: number) => {
      doc.setFont("helvetica", "bold");
      doc.text(label, col, yPos);
      doc.setFont("helvetica", "normal");
      doc.text(value, col + 65, yPos);
    };

    drawRow("Tipo:", state.type, y, leftCol);
    drawRow("Prazo Inicial:", `${state.months} meses`, y, rightCol);
    y += 10;
    drawRow("Valor do Crédito:", formatCurrency(state.creditValue), y, leftCol);
    
    if (hasInsurance) {
        y += 10;
        drawRow("Seguro Mensal:", `${state.insuranceMonthlyPercent}%`, y, leftCol);
        drawRow("Custo Seguro Total:", formatCurrency(result.totalInsurance), y, rightCol);
    }
    
    y += 10;
    drawRow("Taxas Adm + Fundo:", `${(state.adminFeePercent + state.reserveFundPercent).toFixed(2)}%`, y, leftCol);
    if (hasAnticipation) {
         drawRow("Antecipação 1ª Parc.:", `${state.adminFeeAnticipationPercent}%`, y, rightCol);
    }

    // Bid Section in PDF
    if (hasBid) {
        y += 20;
        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(16, 185, 129); // Emerald Color Title
        doc.text("Cenário de Contemplação", margin, y);
        doc.setTextColor(51, 65, 85); // Back to Slate
        y += 10;
        doc.setDrawColor(226, 232, 240);
        doc.line(margin, y, pageWidth - margin, y);
        y += 15;
        doc.setFontSize(11);
        doc.setFont("helvetica", "normal");

        drawRow("Lance Livre:", formatCurrency(state.freeBidValue), y, leftCol);
        drawRow("Lance Embutido:", formatCurrency(result.embeddedBidValue), y, rightCol);
        y += 10;
        drawRow("Lance Total:", formatCurrency(result.bidValueTotal), y, leftCol);
        drawRow("Crédito Líquido:", formatCurrency(result.netCredit), y, rightCol);
        
        y += 15;
        
        // --- Bid Options Cards in PDF ---
        const cardWidth = (pageWidth - (margin * 2) - 10) / 2;
        const cardHeight = 35;
        
        // Card 1: Reduce Installment
        doc.setDrawColor(16, 185, 129); // Emerald Border
        doc.setLineWidth(0.5);
        doc.roundedRect(margin, y, cardWidth, cardHeight, 2, 2, 'S');
        
        doc.setFontSize(9);
        doc.setTextColor(16, 185, 129);
        doc.setFont("helvetica", "bold");
        doc.text("OPÇÃO 1: REDUZINDO PARCELA", margin + 5, y + 8);
        
        doc.setTextColor(33, 41, 54);
        doc.setFontSize(14);
        doc.text(formatCurrency(result.scenarioReduceInstallment.newInstallment), margin + 5, y + 20);
        
        doc.setTextColor(100, 116, 139);
        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.text(`${result.scenarioReduceInstallment.newMonths} meses`, margin + 5, y + 28);

        // Card 2: Reduce Term
        const card2X = margin + cardWidth + 10;
        doc.setDrawColor(16, 185, 129);
        doc.roundedRect(card2X, y, cardWidth, cardHeight, 2, 2, 'S');
        
        doc.setFontSize(9);
        doc.setTextColor(16, 185, 129);
        doc.setFont("helvetica", "bold");
        doc.text("OPÇÃO 2: REDUZINDO PRAZO", card2X + 5, y + 8);
        
        doc.setTextColor(33, 41, 54);
        doc.setFontSize(14);
        doc.text(`${result.scenarioReduceTerm.newMonths} meses`, card2X + 5, y + 20);
        
        doc.setTextColor(100, 116, 139);
        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.text(`Parcela: ${formatCurrency(result.scenarioReduceTerm.newInstallment)}`, card2X + 5, y + 28);
        
        y += cardHeight + 8;

        doc.setFontSize(8);
        doc.setTextColor(100, 100, 100);
        doc.text("Após a contemplação o lance ofertado pode amortizar o valor da parcela ou a quantidade de parcelas dependendo a administradora.", margin, y, { maxWidth: pageWidth - (margin*2) });
    }

    // Results (Installments)
    y += 25;
    doc.setTextColor(51, 65, 85);
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Fluxo de Pagamento", margin, y);
    y += 10;
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y, pageWidth - margin, y);

    y += 15;
    
    // --- BLUE CARD START (1ª Parcela) ---
    // Background: Blue-600 (#2563eb -> 37, 99, 235)
    doc.setFillColor(37, 99, 235);
    const cardBlueHeight = 55;
    doc.roundedRect(margin, y, pageWidth - (margin * 2), cardBlueHeight, 4, 4, 'F');

    const cardY = y;
    
    // Label: 1st Installment
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    const label1 = hasAnticipation ? "1ª Parcela (Investimento Inicial)" : "1ª Parcela (c/ Seguro)";
    doc.text(label1, margin + 10, cardY + 15);

    // Value: 1st Installment
    doc.setFontSize(24);
    doc.setFont("helvetica", "bold");
    doc.text(formatCurrency(result.monthlyInstallment), margin + 10, cardY + 30);

    // Disclaimer Note
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(219, 234, 254); // Blue-100
    const note = hasAnticipation 
        ? "* Inclui antecipação de taxa administrativa" 
        : `* Inclui taxas administrativas${hasInsurance ? " e seguro" : ""}`;
    doc.text(note, margin + 10, cardY + 45);

    // Right Side: Demais Parcelas (Only if anticipation)
    if (hasAnticipation) {
        // Darker Blue Box
        doc.setFillColor(30, 64, 175); // Blue-800 approx
        const subBoxWidth = 80;
        const subBoxHeight = 35;
        const subBoxX = pageWidth - margin - 10 - subBoxWidth;
        const subBoxY = cardY + (cardBlueHeight - subBoxHeight) / 2;
        
        doc.roundedRect(subBoxX, subBoxY, subBoxWidth, subBoxHeight, 2, 2, 'F');

        // Text inside sub box (Aligned Right)
        doc.setTextColor(191, 219, 254); // Blue-200
        doc.setFontSize(8);
        doc.setFont("helvetica", "normal");
        const subLabel = "Demais Parcelas";
        const subLabelWidth = doc.getTextWidth(subLabel);
        doc.text(subLabel, subBoxX + subBoxWidth - 10 - subLabelWidth, subBoxY + 12);

        doc.setTextColor(255, 255, 255);
        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        const subValue = formatCurrency(result.standardMonthlyInstallment);
        const subValueWidth = doc.getTextWidth(subValue);
        doc.text(subValue, subBoxX + subBoxWidth - 10 - subValueWidth, subBoxY + 25);
    }
    // --- BLUE CARD END ---

    y += cardBlueHeight + 15;

    // Total Investment Line
    doc.setTextColor(51, 65, 85);
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text("Investimento Total Previsto:", margin, y);
    printRight(formatCurrency(result.totalPaid), y);

    doc.save(`simulacao_consorcio_${state.clientName ? state.clientName.replace(/\s+/g, '_') : 'novo'}.pdf`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-800">Resultado da Simulação</h3>
        <button 
          onClick={generatePDF}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors shadow-lg shadow-slate-200"
        >
          <Download size={16} />
          Exportar PDF
        </button>
      </div>

      {/* Main Proposal Card */}
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100 relative">
        {/* Removed Brand Header as requested */}

        {/* Client & Consultant Info Bar */}
        <div className="bg-slate-50 border-b border-slate-100 p-4 flex flex-col sm:flex-row justify-between gap-4">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                    <User size={20} />
                </div>
                <div>
                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Cliente</p>
                    <p className="font-semibold text-slate-800">{state.clientName || "Cliente Interessado"}</p>
                </div>
            </div>
            <div className="flex items-center gap-3 sm:text-right sm:flex-row-reverse">
                <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                    <BadgeCheck size={20} />
                </div>
                <div>
                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Consultor</p>
                    <p className="font-semibold text-slate-800">{state.consultantName || "Consultor Especialista"}</p>
                    {state.consultantPhone && <p className="text-xs text-slate-500">{state.consultantPhone}</p>}
                </div>
            </div>
        </div>

        {/* Main Content Grid */}
        <div className="p-6 space-y-8">
            
            {/* 1. The Deal (Credit & Term) */}
            <div className="grid grid-cols-2 gap-8 pb-6 border-b border-dashed border-slate-200">
                <div>
                    <p className="text-sm text-slate-500 mb-1">Valor do Crédito</p>
                    <p className="text-2xl sm:text-3xl font-bold text-slate-900">{formatCurrency(state.creditValue)}</p>
                </div>
                <div className="text-right">
                    <p className="text-sm text-slate-500 mb-1">Prazo do Plano</p>
                    <p className="text-2xl sm:text-3xl font-bold text-slate-900">{state.months} <span className="text-base font-medium text-slate-500">meses</span></p>
                </div>
            </div>

            {/* 2. The Installment (Highlight) */}
            <div className="bg-blue-600 rounded-xl p-6 text-white relative overflow-hidden shadow-lg shadow-blue-200">
                <div className="absolute -right-6 -bottom-6 opacity-20 text-white">
                    <Calculator size={100} />
                </div>
                
                <div className="relative z-10 flex flex-col sm:flex-row justify-between items-end sm:items-center gap-4">
                    <div>
                        <p className="text-blue-100 text-sm font-medium mb-1">1ª Parcela (Investimento Inicial)</p>
                        <p className="text-4xl font-bold tracking-tight">{formatCurrency(result.monthlyInstallment)}</p>
                        <p className="text-xs text-blue-200 mt-2">
                             {hasAnticipation 
                                ? "* Inclui antecipação de taxa administrativa" 
                                : `* Inclui taxas administrativas${hasInsurance ? " e seguro" : ""}`
                             }
                        </p>
                    </div>

                    {hasAnticipation && (
                        <div className="bg-blue-800/50 p-3 rounded-lg border border-blue-500/30 text-right min-w-[140px]">
                            <p className="text-xs text-blue-200 mb-1">Demais Parcelas</p>
                            <p className="text-xl font-bold">{formatCurrency(result.standardMonthlyInstallment)}</p>
                        </div>
                    )}
                </div>
            </div>

            {/* 3. Breakdown of Fees */}
            <div>
                <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">Composição do Plano</h4>
                <div className="bg-slate-50 rounded-lg p-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                        <span className="block text-slate-400 text-xs">Taxa Admin. Total</span>
                        <span className="font-semibold text-slate-700">{state.adminFeePercent}%</span>
                    </div>
                    <div>
                        <span className="block text-slate-400 text-xs">Fundo Reserva</span>
                        <span className="font-semibold text-slate-700">{state.reserveFundPercent}%</span>
                    </div>
                    {hasInsurance ? (
                        <div>
                            <span className="block text-slate-400 text-xs">Seguro Mensal</span>
                            <span className="font-semibold text-slate-700">{state.insuranceMonthlyPercent}% ({formatCurrency(result.monthlyInsurance)})</span>
                        </div>
                    ) : (
                         <div>
                            <span className="block text-slate-400 text-xs">Seguro</span>
                            <span className="font-semibold text-slate-400">Não incluso</span>
                        </div>
                    )}
                    <div>
                        <span className="block text-slate-400 text-xs">Custo Total (%)</span>
                        <span className="font-semibold text-slate-700">{result.totalCostPercent.toFixed(2)}%</span>
                    </div>
                </div>
            </div>

            {/* 4. Bid Simulation (Conditional) */}
            {hasBid && (
                <div className="border-t border-slate-100 pt-6">
                     <h4 className="text-sm font-bold text-emerald-700 uppercase tracking-wider mb-3 flex items-center gap-2">
                        <TargetIcon />
                        Cenário de Contemplação
                    </h4>
                    
                    {/* Disclaimer Bar */}
                    <div className="flex items-start gap-2 bg-amber-50 text-amber-800 p-3 rounded-lg text-xs mb-4 border border-amber-100">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <p>Após a contemplação o lance ofertado pode amortizar o valor da parcela ou a quantidade de parcelas dependendo a administradora.</p>
                    </div>

                    <div className="bg-emerald-50 rounded-xl border border-emerald-100 p-5">
                        {/* Bid Values Info */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6 text-sm">
                            <div className="space-y-1">
                                <span className="block text-emerald-800 text-xs uppercase font-bold">Lance Livre</span>
                                <span className="text-lg font-semibold text-emerald-900">{formatCurrency(state.freeBidValue)}</span>
                            </div>
                            <div className="space-y-1">
                                <span className="block text-emerald-800 text-xs uppercase font-bold">Lance Embutido ({state.embeddedBidPercent}%)</span>
                                <span className="text-lg font-semibold text-emerald-900">{formatCurrency(result.embeddedBidValue)}</span>
                            </div>
                             <div className="space-y-1">
                                <span className="block text-emerald-800 text-xs uppercase font-bold">Lance Total</span>
                                <span className="text-lg font-bold text-emerald-700">{formatCurrency(result.bidValueTotal)}</span>
                            </div>
                        </div>

                        {/* Scenarios Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            
                            {/* Card 1: Normal */}
                            <div className="bg-white p-4 rounded-lg border border-emerald-100 shadow-sm opacity-70 hover:opacity-100 transition-opacity">
                                <p className="text-xs font-bold text-slate-400 uppercase mb-2">Parcela Normal</p>
                                <p className="text-xl font-bold text-slate-700">{formatCurrency(result.standardMonthlyInstallment)}</p>
                                <p className="text-xs text-slate-500 mt-1">{state.months} meses</p>
                                <p className="text-[10px] text-slate-400 mt-2">Sem lance / Antes da contemplação</p>
                            </div>

                            {/* Card 2: Reduce Installment */}
                            <div className="bg-white p-4 rounded-lg border-2 border-emerald-500 shadow-md relative">
                                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                                    OPÇÃO 1
                                </div>
                                <p className="text-xs font-bold text-emerald-700 uppercase mb-2">Reduzindo Parcela</p>
                                <p className="text-xl font-bold text-emerald-600">{formatCurrency(result.scenarioReduceInstallment.newInstallment)}</p>
                                <p className="text-xs text-slate-500 mt-1">{result.scenarioReduceInstallment.newMonths} meses</p>
                                <p className="text-[10px] text-emerald-600/70 mt-2 font-medium">Parcela menor, mesmo prazo</p>
                            </div>

                            {/* Card 3: Reduce Term */}
                            <div className="bg-white p-4 rounded-lg border-2 border-emerald-500 shadow-md relative">
                                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                                    OPÇÃO 2
                                </div>
                                <p className="text-xs font-bold text-emerald-700 uppercase mb-2">Reduzindo Prazo</p>
                                <p className="text-xl font-bold text-emerald-600">{result.scenarioReduceTerm.newMonths} meses</p>
                                <p className="text-xs text-slate-500 mt-1">Parcela: {formatCurrency(result.scenarioReduceTerm.newInstallment)}</p>
                                <p className="text-[10px] text-emerald-600/70 mt-2 font-medium">Quita mais rápido</p>
                            </div>

                        </div>
                        
                        <div className="mt-4 pt-4 border-t border-emerald-200/50">
                             <div className="flex justify-between items-center text-sm">
                                <span className="text-emerald-800">Crédito Líquido na Mão</span>
                                <span className="font-bold text-emerald-900 text-lg">{formatCurrency(result.netCredit)}</span>
                             </div>
                        </div>
                    </div>
                </div>
            )}
            
            {/* Total Paid Footer */}
            <div className="flex items-center justify-between text-xs text-slate-400 pt-4 border-t border-slate-100">
                <p>Simulação sujeita a alteração de valores e disponibilidade do grupo.</p>
                <p>Total Previsto: <span className="font-medium text-slate-600">{formatCurrency(result.totalPaid)}</span></p>
            </div>
        </div>
      </div>
    </div>
  );
};

const TargetIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-emerald-600">
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
        <circle cx="12" cy="12" r="6" stroke="currentColor" strokeWidth="2"/>
        <circle cx="12" cy="12" r="2" fill="currentColor"/>
    </svg>
);