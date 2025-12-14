import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { CalculationResult, SimulationState } from '../types';

interface ChartSectionProps {
  result: CalculationResult;
  state: SimulationState;
}

export const ChartSection: React.FC<ChartSectionProps> = ({ result, state }) => {
  const data = [
    { name: 'Crédito', value: state.creditValue },
    { name: 'Taxa Adm.', value: state.creditValue * (state.adminFeePercent / 100) },
    { name: 'Fundo Res.', value: state.creditValue * (state.reserveFundPercent / 100) },
    { name: 'Seguro', value: result.totalInsurance },
  ];

  // Filter out zero values
  const activeData = data.filter(d => d.value > 0);

  const COLORS = ['#2563eb', '#f59e0b', '#10b981', '#6366f1'];

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-full flex flex-col">
      <h3 className="text-lg font-semibold text-slate-800 mb-4">Composição do Custo</h3>
      <div className="flex-1 w-full min-h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={activeData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
            >
              {activeData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip 
              formatter={(value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)}
              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            />
            <Legend verticalAlign="bottom" height={36} iconType="circle" />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};