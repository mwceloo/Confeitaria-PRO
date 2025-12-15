
import React from 'react';
import { DollarSign, TrendingUp, Wallet, Info, Briefcase, Zap, Heart } from 'lucide-react';
import { formatCurrency } from '../utils';
import { CalculationResult } from '../types';

interface SummaryCardProps {
  results: CalculationResult;
  otherCosts: number | string;
  multiplier: number | string;
  setOtherCosts: (val: string) => void;
  setMultiplier: (val: string) => void;
}

export const SummaryCard: React.FC<SummaryCardProps> = ({
  results,
  otherCosts,
  multiplier,
  setOtherCosts,
  setMultiplier,
}) => {
  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      
      {/* Pricing Structure Section - Gray background in Light Mode */}
      <div className="bg-slate-100 dark:bg-slate-800/50 rounded-2xl p-6 border border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-2 mb-6">
           <div className="bg-white dark:bg-slate-700 p-1.5 rounded-lg shadow-sm text-secondary-light dark:text-slate-300">
              <DollarSign size={18} />
           </div>
           <div>
              <h3 className="text-lg font-bold text-secondary dark:text-white leading-tight">Estrutura de Precificação</h3>
              <p className="text-xs text-secondary-light dark:text-slate-400">Defina os parâmetros do seu negócio</p>
           </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Direct Costs Input */}
          <div>
              <label className="block text-xs font-bold text-secondary-light dark:text-slate-400 uppercase tracking-wide mb-2">
                Custos Extras (CMV)
              </label>
              <div className="relative group">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-medium">R$</span>
                <input 
                  type="number" 
                  step="0.10"
                  value={otherCosts}
                  onChange={(e) => setOtherCosts(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 text-base border-2 border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-secondary dark:text-white rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none font-semibold transition-all"
                  placeholder="0.00"
                />
              </div>
          </div>

          {/* Multiplier Input */}
          <div>
              <label className="block text-xs font-bold text-secondary-light dark:text-slate-400 uppercase tracking-wide mb-2 flex items-center gap-1">
                Markup Multiplicador
                <div className="group relative inline-block ml-1">
                  <Info size={14} className="text-primary cursor-help" />
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-secondary dark:bg-slate-900 text-white text-xs rounded-xl shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 font-medium leading-relaxed border border-slate-600">
                    O padrão <span className="text-primary font-bold">3.5x</span> cobre CMV, Custos e Lucro.
                  </div>
                </div>
              </label>
              
              <div className="flex items-center gap-3">
                <div className="relative flex-grow">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-primary font-bold text-lg">x</span>
                  <input 
                    type="number" 
                    step="0.1"
                    min="1"
                    value={multiplier}
                    onChange={(e) => setMultiplier(e.target.value)}
                    className="w-full pl-8 pr-4 py-3 text-center text-xl border-2 border-primary/30 bg-white dark:bg-slate-800 dark:border-primary/50 text-primary font-bold rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                  />
                </div>
                <button 
                  onClick={() => setMultiplier("3.5")} 
                  className="px-3 py-3 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-xs font-bold text-secondary-light dark:text-slate-300 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors uppercase tracking-wider"
                >
                  Reset
                </button>
              </div>
          </div>
        </div>
      </div>

      {/* Analysis & Price Display */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Value Distribution - White card in Light Mode */}
        <div className="md:col-span-1 bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col justify-center">
            <h4 className="text-xs font-bold text-secondary-light dark:text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
              <TrendingUp size={14} /> Destino do Valor
            </h4>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm p-2 rounded-lg bg-slate-50 dark:bg-slate-900/50">
                  <span className="text-slate-500 dark:text-slate-400 flex items-center gap-2"><Zap size={14} /> Repor Estoque</span>
                  <span className="font-semibold text-secondary dark:text-slate-200">{formatCurrency(results.cmv)}</span>
              </div>
              
              <div className="flex justify-between items-center text-sm p-2 rounded-lg bg-blue-50 dark:bg-blue-900/10">
                  <span className="text-blue-500 flex items-center gap-2"><Briefcase size={14} /> Mão de Obra</span>
                  <span className="font-semibold text-secondary dark:text-slate-200">{formatCurrency(results.breakdown.laborCost)}</span>
              </div>
              
              <div className="flex justify-between items-center text-sm p-2 rounded-lg bg-orange-50 dark:bg-orange-900/10">
                  <span className="text-orange-500 flex items-center gap-2"><Wallet size={14} /> Custos Fixos</span>
                  <span className="font-semibold text-secondary dark:text-slate-200">{formatCurrency(results.breakdown.fixedCost)}</span>
              </div>

               <div className="flex justify-between items-center text-sm pt-3 mt-1 border-t border-dashed border-slate-200 dark:border-slate-700">
                  <span className="text-success font-bold flex items-center gap-2"><Heart size={14} /> Lucro Líquido</span>
                  <span className="font-bold text-success text-base">{formatCurrency(results.breakdown.netProfit)}</span>
              </div>
            </div>
        </div>

        {/* REVENUE CARD (Dark Gradient always) */}
        <div className="md:col-span-2 bg-gradient-to-br from-[#1E293B] to-[#334155] dark:from-[#0F172A] dark:to-[#1E293B] text-white p-8 rounded-2xl shadow-xl flex flex-col justify-between relative overflow-hidden min-h-[220px]">
          <div className="absolute top-0 right-0 w-48 h-48 bg-primary rounded-full blur-[80px] opacity-20 pointer-events-none"></div>
          
          <div className="relative z-10 flex justify-between items-start">
             <div>
                <div className="text-xs text-slate-400 uppercase font-bold tracking-widest mb-1">Custo Total (CMV)</div>
                <div className="text-2xl font-bold text-white">{formatCurrency(results.cmv)}</div>
             </div>
             <div className="text-right">
                <div className="inline-block bg-primary/20 border border-primary/30 backdrop-blur-sm px-3 py-1 rounded-lg">
                    <span className="text-xs text-primary-light uppercase font-bold tracking-wider mr-2">Fator</span>
                    <span className="font-bold text-primary-light text-lg leading-none">{results.multiplier}x</span>
                </div>
             </div>
          </div>

          <div className="relative z-10 mt-8">
              <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
                <Wallet size={14} /> Preço de Venda Sugerido
              </p>
              <div className="flex items-end gap-3">
                <span className="text-5xl md:text-6xl font-extrabold text-success leading-none tracking-tight">
                  {formatCurrency(results.sellingPrice)}
                </span>
                <span className="text-sm text-slate-400 font-medium mb-1.5">/ receita</span>
              </div>
          </div>
        </div>
      </div>

    </div>
  );
};
