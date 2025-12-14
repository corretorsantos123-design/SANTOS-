import React, { useState, useMemo, useEffect } from 'react';
import { InputSection } from './components/InputSection';
import { ResultsDisplay } from './components/ResultsDisplay';
import { ChartSection } from './components/ChartSection';
import { AIAdvisor } from './components/AIAdvisor';
import { SaveLoadModal } from './components/SaveLoadModal';
import { SimulationState, CalculationResult, ConsortiumType, SavedSimulation } from './types';
import { User, Phone, Briefcase, Upload, Save, FolderOpen } from 'lucide-react';

// Custom Logo Component mimicking the Blue/Gold design
const CustomLogo = () => (
  <svg width="48" height="48" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
    <circle cx="50" cy="50" r="48" fill="white" />
    {/* Outer C shape - Blue top/bottom */}
    <path d="M85 25C80 15 70 8 50 8C26 8 8 26 8 50C8 74 26 92 50 92C70 92 80 85 85 75" stroke="#0f172a" strokeWidth="16" strokeLinecap="round" />
    {/* Inner Gold accents mimicking the cuts */}
    <path d="M50 8V45" stroke="#0f172a" strokeWidth="16" />
    <path d="M50 55V92" stroke="#eab308" strokeWidth="16" />
    
    {/* Stylized fill for the bottom C part */}
    <path d="M22 75C28 85 38 92 50 92V55C38 55 28 62 22 75Z" fill="#eab308" />
    {/* Stylized fill for the top C part */}
    <path d="M22 25C28 15 38 8 50 8V45C38 45 28 38 22 25Z" fill="#0f172a" />
  </svg>
);

const STORAGE_KEY = 'consortium_simulations_v1';
const BRANDING_KEY = 'consortium_branding_v1';

const App: React.FC = () => {
  const [simulationState, setSimulationState] = useState<SimulationState>(() => {
    // Try to load branding defaults from localStorage
    let initialBranding = {
        companyName: 'Simulador de Consórcio',
        logoUrl: null as string | null
    };
    
    try {
        const savedBranding = localStorage.getItem(BRANDING_KEY);
        if (savedBranding) {
            const parsed = JSON.parse(savedBranding);
            if (parsed.companyName) initialBranding.companyName = parsed.companyName;
            if (parsed.logoUrl) initialBranding.logoUrl = parsed.logoUrl;
        }
    } catch (e) {
        console.error("Failed to load branding", e);
    }

    return {
      type: ConsortiumType.AUTO,
      creditValue: 50000,
      months: 60,
      adminFeePercent: 15,
      adminFeeAnticipationPercent: 0,
      reserveFundPercent: 2,
      insuranceMonthlyPercent: 0.0, // Default 0
      freeBidValue: 0,
      embeddedBidPercent: 0,
      clientName: '',
      consultantName: '',
      consultantPhone: '',
      companyName: initialBranding.companyName,
      logoUrl: initialBranding.logoUrl
    };
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [savedSimulations, setSavedSimulations] = useState<SavedSimulation[]>([]);

  // Load saved simulations from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setSavedSimulations(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse saved simulations", e);
      }
    }
  }, []);

  // Persist branding changes automatically
  useEffect(() => {
      try {
          const branding = {
              companyName: simulationState.companyName,
              logoUrl: simulationState.logoUrl
          };
          localStorage.setItem(BRANDING_KEY, JSON.stringify(branding));
      } catch (e) {
          console.error("Failed to save branding settings", e);
      }
  }, [simulationState.companyName, simulationState.logoUrl]);

  const handleStateChange = (updates: Partial<SimulationState>) => {
    setSimulationState(prev => {
      // Logic to adjust defaults based on type change if needed
      if (updates.type && updates.type !== prev.type) {
        if (updates.type === ConsortiumType.REAL_ESTATE) {
            return { ...prev, ...updates, creditValue: 250000, months: 180, adminFeePercent: 20, insuranceMonthlyPercent: 0.035, freeBidValue: 0, embeddedBidPercent: 0, adminFeeAnticipationPercent: 0 };
        }
        if (updates.type === ConsortiumType.AUTO) {
            return { ...prev, ...updates, creditValue: 50000, months: 60, adminFeePercent: 15, insuranceMonthlyPercent: 0.0, freeBidValue: 0, embeddedBidPercent: 0, adminFeeAnticipationPercent: 0 };
        }
        if (updates.type === ConsortiumType.SERVICE) {
            return { ...prev, ...updates, creditValue: 15000, months: 36, adminFeePercent: 12, insuranceMonthlyPercent: 0.0, freeBidValue: 0, embeddedBidPercent: 0, adminFeeAnticipationPercent: 0 };
        }
      }
      return { ...prev, ...updates };
    });
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        handleStateChange({ logoUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveSimulation = () => {
    const defaultName = simulationState.clientName 
        ? `${simulationState.clientName} - ${simulationState.type}` 
        : `Simulação ${simulationState.type}`;
        
    const name = window.prompt("Nome da Simulação:", defaultName);
    
    if (name) {
        const newSimulation: SavedSimulation = {
            id: Date.now().toString(),
            name,
            date: new Date().toISOString(),
            state: simulationState
        };
        
        const updatedList = [newSimulation, ...savedSimulations];
        setSavedSimulations(updatedList);
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList));
            alert("Simulação salva com sucesso!");
        } catch (e) {
            alert("Erro ao salvar: O limite de armazenamento do navegador pode ter sido excedido (provavelmente devido ao tamanho da imagem). Tente usar uma logo menor.");
        }
    }
  };

  const handleLoadSimulation = (simulation: SavedSimulation) => {
      setSimulationState(simulation.state);
      setIsModalOpen(false);
  };

  const handleDeleteSimulation = (id: string) => {
      const updatedList = savedSimulations.filter(sim => sim.id !== id);
      setSavedSimulations(updatedList);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList));
  };

  const results: CalculationResult = useMemo(() => {
    const { 
      creditValue, 
      months, 
      adminFeePercent, 
      reserveFundPercent,
      insuranceMonthlyPercent,
      freeBidValue,
      embeddedBidPercent,
      adminFeeAnticipationPercent = 0
    } = simulationState;
    
    // 1. Calculate Standard Fees (Fixed % over Credit)
    const totalFixedFeesPercent = adminFeePercent + reserveFundPercent;
    
    // Total Value of Fixed Fees (Money)
    const totalFixedFeesValue = creditValue * (totalFixedFeesPercent / 100);
    
    // Value to be paid upfront (Anticipation)
    const anticipationValue = creditValue * (adminFeeAnticipationPercent / 100);
    
    // Remaining Fees to amortize over all installments
    const remainingFixedFeesValue = totalFixedFeesValue - anticipationValue;
    const totalDebtExcludingInsurance = creditValue + remainingFixedFeesValue;
    
    // 2. Calculate Insurance (Monthly % over Credit)
    const monthlyInsurance = creditValue * (insuranceMonthlyPercent / 100);
    const totalInsurance = monthlyInsurance * months;

    // 3. Total Costs
    const totalFees = totalFixedFeesValue + totalInsurance;
    const totalPaid = creditValue + totalFees;
    
    // 4. Monthly Installment Calculation
    
    // Standard Base Installment (Installments 2 to N)
    const baseStandardInstallment = totalDebtExcludingInsurance / months;
    const standardMonthlyInstallment = baseStandardInstallment + monthlyInsurance;

    // First Installment
    const monthlyInstallment = standardMonthlyInstallment + anticipationValue;

    // Total cost percent relative to credit
    const totalCostPercent = (totalFees / creditValue) * 100;

    // 5. Calculate Bid Values
    const embeddedBidValue = creditValue * (embeddedBidPercent / 100);
    const bidValueTotal = freeBidValue + embeddedBidValue;
    const netCredit = creditValue - embeddedBidValue;

    // 6. Amortization Logic (Post-Bid)
    // We assume the bid reduces the Balance Due.
    const validBid = Math.min(bidValueTotal, totalPaid);
    const remainingTotalBalance = Math.max(0, totalPaid - validBid);

    // Scenario A: Reduce Installment Value (Term stays same)
    // simplified: New Balance / Months
    const reduceInstallmentValue = remainingTotalBalance / months; 
    
    // Scenario B: Reduce Term (Installment stays same - technically standard installment)
    // simplified: New Balance / Standard Installment
    let reduceTermMonths = 0;
    if (standardMonthlyInstallment > 0) {
        reduceTermMonths = Math.ceil(remainingTotalBalance / standardMonthlyInstallment);
    }
    
    // For the Scenario B 'Installment', we typically keep the standard installment
    const reduceTermInstallmentValue = standardMonthlyInstallment;

    return {
      monthlyInstallment, // 1st Installment
      standardMonthlyInstallment, // 2nd+ Installment
      totalPaid,
      totalFees,
      totalCostPercent,
      monthlyInsurance,
      totalInsurance,
      bidValueTotal,
      embeddedBidValue,
      netCredit,
      scenarioReduceInstallment: {
          newInstallment: reduceInstallmentValue,
          newMonths: months
      },
      scenarioReduceTerm: {
          newInstallment: reduceTermInstallmentValue,
          newMonths: reduceTermMonths
      }
    };
  }, [simulationState]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-12">
      <SaveLoadModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        savedSimulations={savedSimulations}
        onLoad={handleLoadSimulation}
        onDelete={handleDeleteSimulation}
      />

      {/* Header with Logo */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
           <div className="flex items-center gap-3">
              <label className="relative group cursor-pointer">
                <input 
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    onChange={handleLogoChange}
                />
                {simulationState.logoUrl ? (
                    <img 
                        src={simulationState.logoUrl} 
                        alt="Logo" 
                        className="w-12 h-12 object-contain rounded-lg"
                    />
                ) : (
                    <CustomLogo />
                )}
                {/* Edit Overlay */}
                <div className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                    <Upload className="text-white w-4 h-4" />
                </div>
              </label>

              <div className="flex flex-col">
                <input
                    type="text"
                    value={simulationState.companyName}
                    onChange={(e) => handleStateChange({ companyName: e.target.value })}
                    className="text-lg font-bold text-slate-900 leading-tight bg-transparent border-none p-0 focus:ring-0 placeholder-slate-400"
                    placeholder="Nome da Empresa"
                />
                <span className="text-xs text-slate-500 font-medium">Planejamento Inteligente</span>
              </div>
           </div>
           
           <div className="flex items-center gap-2">
             <button 
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 hover:text-blue-600 hover:bg-slate-50 rounded-lg transition-colors border border-transparent hover:border-slate-200"
                title="Carregar Simulação"
             >
                <FolderOpen size={18} />
                <span className="hidden sm:inline">Carregar</span>
             </button>
             <button 
                onClick={handleSaveSimulation}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-sm shadow-blue-200"
                title="Salvar Simulação"
             >
                <Save size={18} />
                <span className="hidden sm:inline">Salvar</span>
             </button>
           </div>
        </div>
      </header>

      {/* Info Bar (Consultant/Client) */}
      <div className="bg-white border-b border-slate-200 shadow-sm relative z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
                    <Briefcase className="w-4 h-4 text-slate-400" />
                    <div className="flex-1">
                        <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Consultor</label>
                        <input 
                            type="text" 
                            className="w-full bg-transparent border-none p-0 text-sm font-medium text-slate-800 placeholder-slate-400 focus:ring-0"
                            placeholder="Nome do Consultor"
                            value={simulationState.consultantName}
                            onChange={(e) => handleStateChange({ consultantName: e.target.value })}
                        />
                    </div>
                </div>

                <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
                    <Phone className="w-4 h-4 text-slate-400" />
                    <div className="flex-1">
                        <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Telefone</label>
                        <input 
                            type="tel" 
                            className="w-full bg-transparent border-none p-0 text-sm font-medium text-slate-800 placeholder-slate-400 focus:ring-0"
                            placeholder="(00) 00000-0000"
                            value={simulationState.consultantPhone}
                            onChange={(e) => handleStateChange({ consultantPhone: e.target.value })}
                        />
                    </div>
                </div>

                <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
                    <User className="w-4 h-4 text-slate-400" />
                    <div className="flex-1">
                        <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Cliente</label>
                        <input 
                            type="text" 
                            className="w-full bg-transparent border-none p-0 text-sm font-medium text-slate-800 placeholder-slate-400 focus:ring-0"
                            placeholder="Nome do Cliente"
                            value={simulationState.clientName}
                            onChange={(e) => handleStateChange({ clientName: e.target.value })}
                        />
                    </div>
                </div>
            </div>
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Inputs */}
          <div className="lg:col-span-5 space-y-6">
            <InputSection 
              state={simulationState} 
              onChange={handleStateChange} 
            />
            {/* Chart was removed from here */}
          </div>

          {/* Right Column: Results & AI */}
          <div className="lg:col-span-7 space-y-6">
            <ResultsDisplay result={results} state={simulationState} />
            
            {/* Chart Section - Moved here to be part of the main result flow */}
            <div className="h-96">
                <ChartSection result={results} state={simulationState} />
            </div>

            <AIAdvisor state={simulationState} result={results} />

            {/* Additional Info Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div className="p-4 bg-white rounded-xl border border-slate-100 shadow-sm">
                 <h4 className="font-semibold text-slate-700 mb-2">Lance Embutido</h4>
                 <p className="text-sm text-slate-500">
                   Utilize parte da própria carta de crédito para aumentar seu lance, facilitando a contemplação sem desembolsar dinheiro imediatamente.
                 </p>
               </div>
               <div className="p-4 bg-white rounded-xl border border-slate-100 shadow-sm">
                 <h4 className="font-semibold text-slate-700 mb-2">Seguro Prestamista</h4>
                 <p className="text-sm text-slate-500">
                   Garante a quitação do saldo devedor em caso de morte ou invalidez, oferecendo segurança para a família.
                 </p>
               </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;