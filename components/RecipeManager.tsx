
import React, { useState, useEffect } from 'react';
import { Save, FolderOpen, Trash2, X, Check, ChefHat } from 'lucide-react';
import { Ingredient, SavedRecipe } from '../types';
import { db } from '../utils';

interface RecipeManagerProps {
  userId: string;
  currentIngredients: Ingredient[];
  currentOtherCosts: number | string;
  onLoadRecipe: (recipe: SavedRecipe) => void;
}

export const RecipeManager: React.FC<RecipeManagerProps> = ({ 
  userId,
  currentIngredients, 
  currentOtherCosts,
  onLoadRecipe 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<'save' | 'load'>('load');
  const [newRecipeName, setNewRecipeName] = useState('');
  
  // Load recipes from DB
  const [recipes, setRecipes] = useState<SavedRecipe[]>([]);

  useEffect(() => {
    if (isOpen) {
      const allRecipes = db.getRecipes();
      // Filter only user recipes
      setRecipes(allRecipes.filter(r => r.userId === userId));
    }
  }, [isOpen, userId]);

  const handleSave = () => {
    if (!newRecipeName.trim()) return;

    const newRecipe: SavedRecipe = {
      id: Date.now().toString(),
      userId: userId, // Link to user
      name: newRecipeName,
      ingredients: currentIngredients,
      otherCosts: currentOtherCosts,
      lastUpdated: new Date().toLocaleDateString('pt-BR')
    };

    db.saveRecipe(newRecipe);
    setRecipes(prev => [...prev, newRecipe]);
    setNewRecipeName('');
    setIsOpen(false); // Close on success
  };

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta receita?')) {
        db.deleteRecipe(id);
        setRecipes(prev => prev.filter(r => r.id !== id));
    }
  };

  const handleLoad = (recipe: SavedRecipe) => {
    onLoadRecipe(recipe);
    setIsOpen(false);
  };

  if (!isOpen) {
    return (
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <button 
            onClick={() => { setIsOpen(true); setMode('save'); }}
            className="flex-1 bg-gradient-to-br from-primary to-primary-hover hover:from-primary-hover hover:to-[#B01769] text-white py-3.5 px-6 rounded-xl text-base font-semibold shadow-glow hover:shadow-glow-hover transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2.5"
        >
            <Save size={18} strokeWidth={2.5} /> 
            <span>Salvar Receita</span>
        </button>
        <button 
            onClick={() => { setIsOpen(true); setMode('load'); }}
            className="flex-1 bg-white dark:bg-bg-card border-2 border-primary text-primary dark:text-primary-light hover:bg-primary-light dark:hover:bg-primary/10 py-3.5 px-6 rounded-xl text-base font-semibold transition-all flex items-center justify-center gap-2.5"
        >
            <FolderOpen size={18} strokeWidth={2.5} /> 
            <span>Minhas Receitas</span>
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-bg-card rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-100 dark:border-slate-700 transition-colors">
        
        {/* Modal Header */}
        <div className="bg-bg-secondary dark:bg-slate-800 p-6 flex justify-between items-center border-b border-slate-200 dark:border-slate-700">
          <div>
            <h3 className="font-bold text-xl text-secondary dark:text-white flex items-center gap-2">
              {mode === 'save' ? <Save className="text-primary" /> : <FolderOpen className="text-primary" />}
              {mode === 'save' ? 'Salvar Nova Receita' : 'Minhas Receitas'}
            </h3>
            <p className="text-sm text-secondary-light dark:text-slate-400 mt-1">
              {mode === 'save' ? 'Salve as quantidades atuais para usar depois' : 'Escolha uma receita para carregar'}
            </p>
          </div>
          <button 
            onClick={() => setIsOpen(false)} 
            className="text-slate-400 hover:text-secondary dark:hover:text-white bg-white dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 rounded-lg p-2 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 bg-white dark:bg-bg-card min-h-[200px] max-h-[60vh] overflow-y-auto custom-scrollbar">
          
          {mode === 'save' ? (
            <div className="space-y-4">
               <div className="space-y-3">
                  <label className="block text-sm font-semibold text-secondary dark:text-slate-300 uppercase tracking-wide">
                    Nome da Receita
                  </label>
                  <input 
                    type="text" 
                    autoFocus
                    placeholder="Ex: Bolo de Cenoura com Chocolate"
                    value={newRecipeName}
                    onChange={(e) => setNewRecipeName(e.target.value)}
                    className="w-full border-2 border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-secondary dark:text-white rounded-xl px-4 py-3 text-base focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder:text-slate-400"
                  />
                  <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Check size={12} /> Serão salvos {currentIngredients.length} ingredientes e seus custos extras.
                  </p>
               </div>
               <button 
                 onClick={handleSave}
                 disabled={!newRecipeName.trim()}
                 className="w-full bg-gradient-to-br from-success to-emerald-600 hover:from-emerald-500 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white py-3.5 rounded-xl font-bold text-base shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 mt-4"
               >
                 <Save size={18} /> Confirmar e Salvar
               </button>
            </div>
          ) : (
            <div className="space-y-3">
               {recipes.length === 0 ? (
                 <div className="text-center py-10 text-slate-400 dark:text-slate-500 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl">
                    <ChefHat size={40} className="mx-auto mb-3 opacity-50" />
                    <p className="text-sm font-medium">Nenhuma receita salva ainda.</p>
                 </div>
               ) : (
                 recipes.map(recipe => (
                   <div key={recipe.id} className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-primary/50 dark:hover:border-primary/50 hover:bg-primary-light/50 dark:hover:bg-slate-700/50 transition-all flex justify-between items-center group cursor-pointer shadow-sm" onClick={() => handleLoad(recipe)}>
                      <div className="flex-grow">
                         <h4 className="font-bold text-secondary dark:text-white text-base mb-1">{recipe.name}</h4>
                         <p className="text-xs text-secondary-light dark:text-slate-400 font-medium">
                           {recipe.ingredients.length} ingredientes • Atualizado em {recipe.lastUpdated}
                         </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button 
                          className="bg-primary/10 text-primary p-2 rounded-lg hover:bg-primary hover:text-white transition-colors"
                          title="Carregar"
                        >
                          <FolderOpen size={16} />
                        </button>
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleDelete(recipe.id); }}
                          className="text-slate-300 hover:text-danger hover:bg-red-50 dark:hover:bg-red-900/20 p-2 rounded-lg transition-colors"
                          title="Excluir"
                        >
                           <Trash2 size={16} />
                        </button>
                      </div>
                   </div>
                 ))
               )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
