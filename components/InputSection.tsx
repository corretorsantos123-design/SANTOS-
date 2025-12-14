import React from 'react';
import { SimulationState, ConsortiumType } from '../types';
import { Car, Home, Wrench, Info, Target, Shield } from 'lucide-react';

interface InputSectionProps {
  state: SimulationState;
  onChange: (newState: Partial<SimulationState>) => void;
}

export const InputSection: React.FC<InputSectionProps> = ({ state, onChange }) => {
  
  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-full">
      <h2 className="text-xl font-semibold text-slate-800 mb-6 flex items-center gap-2">
        <Info className="w-5 h-5 text-blue-600" />
        Configurar Plano
      </h2>

      {/* Type Selector */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        {[
          { type: ConsortiumType.AUTO, icon: Car, label: "Carro" },
          { type: ConsortiumType.REAL_ESTATE, icon: Home, label: "Imóvel" },
          { type: ConsortiumType.SERVICE, icon: Wrench, label: "Serviço" }
        ].map((item) => (
          <button
            key={item.type}
            onClick={() => onChange({ type: item.type })}
            className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${
              state.type === item.type
                ? 'bg-blue-50 border-blue-500 text-blue-700 ring-1 ring-blue-500'
                : 'border-slate-200 text-slate-500 hover:border-blue-200 hover:bg-slate-50'
            }`}
          >
            <item.icon className="w-6 h-6 mb-2" />
            <span className="text-sm font-medium">{item.label}</span>
          </button>
        ))}
      </div>

      <div className="space-y-6">
        {/* Credit Value */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Valor da Carta de Crédito
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">R$</span>
            <input
              type="number"
              value={state.creditValue}
              onChange={(e) => onChange({ creditValue: Number(e.target.value) })}
              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none font-semibold text-slate-800"
            />
          </div>
          <input
            type="range"
            min="10000"
            max="1000000"
            step="1000"
            value={state.creditValue}
            onChange={(e) => onChange({ creditValue: Number(e.target.value) })}
            className="w-full mt-3 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
          />
          <div className="text-right text-xs text-slate-500 mt-1">
            {formatCurrency(state.creditValue)}
          </div>
        </div>

        {/* Duration */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Prazo (meses)
          </label>
          <div className="flex items-center gap-4">
            <input
              type="range"
              min="12"
              max="240"
              step="6"
              value={state.months}
              onChange={(e) => onChange({ months: Number(e.target.value) })}
              className="flex-1 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <input
              type="number"
              value={state.months}
              onChange={(e) => onChange({ months: Number(e.target.value) })}
              className="w-20 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-center font-semibold text-slate-800 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
        </div>

        {/* Fees */}
        <div className="border-b border-slate-100 pb-6">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Taxa Admin. Total (%)
              </label>
              <input
                type="number"
                step="0.01"
                value={state.adminFeePercent}
                onChange={(e) => onChange({ adminFeePercent: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="0.00"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Fundo Reserva (%)
              </label>
              <input
                type="number"
                step="0.01"
                value={state.reserveFundPercent}
                onChange={(e) => onChange({ reserveFundPercent: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="0.00"
              />
            </div>
          </div>
          
          {/* Anticipation */}
           <div>
              <label className="block text-xs font-medium text-slate-600 mb-1 flex justify-between">
                <span>Antecipação Taxa Adm. (1ª Parc.) <span className="text-slate-400 font-normal">(Opcional)</span></span>
                {state.adminFeeAnticipationPercent ? (
                   <span className="text-blue-600 font-bold">{formatCurrency(state.creditValue * (state.adminFeeAnticipationPercent / 100))}</span>
                ) : null}
              </label>
              <div className="flex items-center gap-2">
                 <input
                  type="number"
                  step="0.1"
                  min="0"
                  max={state.adminFeePercent}
                  value={state.adminFeeAnticipationPercent || ''}
                  onChange={(e) => onChange({ adminFeeAnticipationPercent: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="0.00 %"
                />
              </div>
               <p className="text-[10px] text-slate-400 mt-1">Percentual do crédito pago a mais na 1ª parcela.</p>
           </div>
        </div>
        
        {/* Insurance Section */}
        <div className="border-b border-slate-100 pb-6">
           <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <Shield className="w-5 h-5 text-indigo-600" />
            Seguro
          </h2>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Seguro de Vida (% mensal)
            </label>
            <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.001"
                  value={state.insuranceMonthlyPercent}
                  onChange={(e) => onChange({ insuranceMonthlyPercent: Number(e.target.value) })}
                  className="flex-1 px-3 py-2 bg-indigo-50/30 border border-indigo-100 rounded-lg text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="0.00"
                />
                <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-2 rounded-lg">
                    {formatCurrency(state.creditValue * (state.insuranceMonthlyPercent / 100))}/mês
                </span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1">Aproximado. Incide sobre o crédito ou saldo devedor dependendo do contrato.</p>
          </div>
        </div>

        {/* SECTION: Simular Lance */}
        <div>
           <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-emerald-600" />
            Simular Contemplação (Lance)
          </h2>
          
          <div className="space-y-4">
             {/* Lance Livre */}
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Lance Livre (Recurso Próprio)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">R$</span>
                <input
                  type="number"
                  value={state.freeBidValue}
                  onChange={(e) => onChange({ freeBidValue: Number(e.target.value) })}
                  className="w-full pl-10 pr-4 py-2 bg-emerald-50/50 border border-emerald-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-slate-800"
                  placeholder="0,00"
                />
              </div>
            </div>

            {/* Lance Embutido */}
            <div>
               <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-medium text-slate-600">
                    Lance Embutido (% da Carta)
                  </label>
                  <span className="text-xs font-bold text-emerald-600">
                    {formatCurrency(state.creditValue * (state.embeddedBidPercent / 100))}
                  </span>
               </div>
              <input
                type="range"
                min="0"
                max="30"
                step="1"
                value={state.embeddedBidPercent}
                onChange={(e) => onChange({ embeddedBidPercent: Number(e.target.value) })}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
              />
               <div className="text-right text-xs text-slate-500">{state.embeddedBidPercent}%</div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};