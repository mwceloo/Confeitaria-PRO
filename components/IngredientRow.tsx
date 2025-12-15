
import React from 'react';
import { Trash2, ArrowRight } from 'lucide-react';
import { Ingredient } from '../types';
import { calculateLineCost, formatCurrency } from '../utils';

interface IngredientRowProps {
  ingredient: Ingredient;
  onUpdate: (id: number, field: keyof Ingredient, value: string | number) => void;
  onRemove: (id: number) => void;
  // Ref for focus
  inputRef?: React.RefObject<HTMLInputElement>;
}

export const IngredientRow = React.forwardRef<HTMLDivElement, IngredientRowProps>(({ ingredient, onUpdate, onRemove, inputRef }, ref) => {
  const lineCost = calculateLineCost(ingredient);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>, field: keyof Ingredient) => {
    onUpdate(ingredient.id, field, e.target.value);
  };

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>, field: keyof Ingredient) => {
    onUpdate(ingredient.id, field, e.target.value);
  };

  return (
    <div ref={ref} className="bg-white dark:bg-slate-800 p-4 rounded-xl border-2 border-slate-200 dark:border-slate-700 shadow-sm flex flex-col md:flex-row gap-4 items-start md:items-center transition-all hover:border-slate-300 dark:hover:border-slate-600 hover:shadow-md animate-in fade-in slide-in-from-bottom-2 duration-300 group">
      
      {/* Name Input */}
      <div className="flex-grow w-full md:w-auto min-w-[200px]">
        <label className="text-[10px] text-slate-400 font-bold uppercase md:hidden mb-1 block">Ingrediente</label>
        <input 
          ref={inputRef}
          type="text" 
          placeholder="Ex: Farinha de Trigo"
          value={ingredient.name}
          onChange={(e) => handleInputChange(e, 'name')}
          className="w-full bg-transparent border-b-2 border-slate-100 dark:border-slate-700 focus:border-primary dark:focus:border-primary rounded-none px-0 py-2 text-base font-medium text-secondary dark:text-white outline-none transition-all placeholder:text-slate-300 dark:placeholder:text-slate-600"
        />
      </div>

      <div className="flex gap-3 w-full md:w-auto items-center justify-between md:justify-start">
        {/* Buy Data */}
        <div className="flex flex-col md:block w-full md:w-auto">
          <label className="text-[10px] text-slate-400 font-bold uppercase md:hidden mb-1 block">Compra</label>
          <div className="flex gap-0.5 bg-slate-50 dark:bg-slate-900 p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 items-center w-full md:w-auto">
            <div className="relative flex-grow md:w-20">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-success font-bold">R$</span>
              <input 
                type="number" 
                min="0" step="0.01"
                placeholder="0,00"
                value={ingredient.price}
                onChange={(e) => handleInputChange(e, 'price')}
                className="w-full bg-transparent text-center text-secondary dark:text-slate-200 font-medium focus:outline-none h-8 text-sm pl-3"
              />
            </div>
            <div className="w-px h-5 bg-slate-200 dark:bg-slate-700 mx-1"></div>
            <div className="w-16">
              <input 
                type="number" 
                min="0"
                placeholder="Qtd"
                value={ingredient.amountBought}
                onChange={(e) => handleInputChange(e, 'amountBought')}
                className="w-full bg-transparent text-center text-secondary dark:text-slate-200 focus:outline-none h-8 text-sm"
              />
            </div>
            <div className="w-14 bg-white dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-600 ml-1">
              <select 
                value={ingredient.unitBought}
                onChange={(e) => handleSelectChange(e, 'unitBought')}
                className="w-full bg-transparent text-xs font-bold text-secondary-light dark:text-slate-400 focus:outline-none h-8 text-center"
              >
                <option value="kg">kg</option>
                <option value="g">g</option>
                <option value="l">L</option>
                <option value="ml">ml</option>
                <option value="un">un</option>
                <option value="cx">cx</option>
              </select>
            </div>
          </div>
        </div>

        {/* Arrow Icon */}
        <div className="hidden md:flex text-slate-300 dark:text-slate-600 px-1 items-center justify-center pt-2">
            <ArrowRight size={16} />
        </div>

        {/* Usage Data */}
        <div className="flex flex-col md:block w-full md:w-auto">
           <label className="text-[10px] text-slate-400 font-bold uppercase md:hidden mb-1 block">Uso</label>
           <div className="flex gap-0.5 bg-primary-light dark:bg-primary/10 p-1.5 rounded-lg border border-primary/20 items-center w-full md:w-auto">
            <div className="w-16 flex-grow">
              <input 
                type="number" 
                min="0"
                placeholder="Uso"
                value={ingredient.amountUsed}
                onChange={(e) => handleInputChange(e, 'amountUsed')}
                className="w-full bg-transparent text-center text-primary dark:text-primary-hover font-bold focus:outline-none h-8 text-sm"
              />
            </div>
            <div className="w-14 bg-white dark:bg-slate-800 rounded border border-primary/20 dark:border-primary/20 ml-1">
              <select 
                value={ingredient.unitUsed}
                onChange={(e) => handleSelectChange(e, 'unitUsed')}
                className="w-full bg-transparent text-xs font-bold text-primary dark:text-primary-hover focus:outline-none h-8 text-center"
              >
                <option value="g">g</option>
                <option value="kg">kg</option>
                <option value="ml">ml</option>
                <option value="l">L</option>
                <option value="un">un</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Calculated Cost & Actions */}
      <div className="flex items-end md:items-center justify-between w-full md:w-auto gap-3 pl-2 border-t md:border-t-0 border-slate-100 dark:border-slate-700 pt-3 md:pt-0 mt-1 md:mt-0">
        <div className="md:hidden">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Custo Proporcional</span>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto justify-end">
            <div className="text-sm font-bold text-secondary dark:text-white bg-slate-50 dark:bg-slate-900 rounded-lg px-3 py-1.5 min-w-[80px] text-right border border-slate-100 dark:border-slate-700">
            {formatCurrency(lineCost)}
            </div>
            <button 
            onClick={() => onRemove(ingredient.id)}
            className="text-slate-300 dark:text-slate-600 hover:text-danger hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg p-2 transition-colors active:scale-95"
            title="Remover"
            >
            <Trash2 size={18} />
            </button>
        </div>
      </div>

    </div>
  );
});

IngredientRow.displayName = 'IngredientRow';
