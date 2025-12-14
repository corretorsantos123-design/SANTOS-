import React from 'react';
import { X, Trash2, FolderOpen, Calendar } from 'lucide-react';
import { SavedSimulation } from '../types';

interface SaveLoadModalProps {
  isOpen: boolean;
  onClose: () => void;
  savedSimulations: SavedSimulation[];
  onLoad: (simulation: SavedSimulation) => void;
  onDelete: (id: string) => void;
}

export const SaveLoadModal: React.FC<SaveLoadModalProps> = ({
  isOpen,
  onClose,
  savedSimulations,
  onLoad,
  onDelete,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[80vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <h3 className="font-semibold text-slate-800 flex items-center gap-2">
            <FolderOpen className="w-5 h-5 text-blue-600" />
            Simulações Salvas
          </h3>
          <button 
            onClick={onClose}
            className="p-1 hover:bg-slate-200 rounded-full transition-colors text-slate-500"
          >
            <X size={20} />
          </button>
        </div>

        {/* List */}
        <div className="overflow-y-auto p-4 space-y-3 flex-1">
          {savedSimulations.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <FolderOpen size={48} className="mx-auto mb-3 opacity-20" />
              <p>Nenhuma simulação salva encontrada.</p>
            </div>
          ) : (
            savedSimulations.map((sim) => (
              <div 
                key={sim.id} 
                className="group flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50/50 transition-all bg-white shadow-sm"
              >
                <button 
                  onClick={() => onLoad(sim)}
                  className="flex-1 text-left"
                >
                  <div className="font-medium text-slate-800 group-hover:text-blue-700">
                    {sim.name}
                  </div>
                  <div className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                    <Calendar size={10} />
                    {new Date(sim.date).toLocaleDateString('pt-BR')} às {new Date(sim.date).toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'})}
                    <span className="mx-1">•</span>
                    {sim.state.type}
                  </div>
                </button>
                
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if(window.confirm('Tem certeza que deseja excluir esta simulação?')) {
                        onDelete(sim.id);
                    }
                  }}
                  className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Excluir"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 text-center text-xs text-slate-400">
          Os dados são salvos apenas no navegador deste dispositivo.
        </div>
      </div>
    </div>
  );
};