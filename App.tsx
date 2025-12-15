
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Plus, PieChart, ChefHat, LogOut, User as UserIcon } from 'lucide-react';
import { Header } from './components/Header';
import { IngredientRow } from './components/IngredientRow';
import { SummaryCard } from './components/SummaryCard';
import { RecipeManager } from './components/RecipeManager';
import { Login } from './components/Login';
import { FirstAccess } from './components/FirstAccess';
import { AdminDashboard } from './components/AdminDashboard';
import { Ingredient, SavedRecipe, User } from './types';
import { calculateTotals, db } from './utils';

const App: React.FC = () => {
  // Auth State
  const [user, setUser] = useState<User | null>(null);
  
  // App State
  const [recipeName, setRecipeName] = useState<string>('');
  const [ingredients, setIngredients] = useState<Ingredient[]>([
    { id: 1, name: 'Farinha de Trigo', price: 10.00, amountBought: 1, unitBought: 'kg', amountUsed: 300, unitUsed: 'g' },
    { id: 2, name: 'Ovos', price: 15.00, amountBought: 30, unitBought: 'un', amountUsed: 3, unitUsed: 'un' },
    { id: 3, name: 'Óleo', price: 9.50, amountBought: 900, unitBought: 'ml', amountUsed: 200, unitUsed: 'ml' },
    { id: 4, name: 'Açúcar', price: 5.00, amountBought: 1, unitBought: 'kg', amountUsed: 250, unitUsed: 'g' },
    { id: 5, name: 'Chocolate em Pó', price: 25.00, amountBought: 500, unitBought: 'g', amountUsed: 100, unitUsed: 'g' },
  ]);
  const [otherCosts, setOtherCosts] = useState<number | string>(5.00); 
  const [multiplier, setMultiplier] = useState<number | string>(3.5);
  
  // Theme Management
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);

  // Refs for Scroll Logic
  const newIngredientRef = useRef<HTMLDivElement | null>(null);
  const ingredientInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    db.init(); // Initialize DB (Admin) if empty
    
    // Check saved auth
    const savedUserStr = sessionStorage.getItem('confeitaria_auth');
    if (savedUserStr) {
       setUser(JSON.parse(savedUserStr));
    }

    // Theme init
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    } else {
      setIsDarkMode(false);
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    sessionStorage.setItem('confeitaria_auth', JSON.stringify(loggedInUser));
  };

  const handleLogout = () => {
    setUser(null);
    sessionStorage.removeItem('confeitaria_auth');
    // Reset App State
    setRecipeName('');
    setIngredients([]);
  };

  const toggleTheme = () => {
    if (isDarkMode) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      setIsDarkMode(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      setIsDarkMode(true);
    }
  };

  const handleAddIngredient = useCallback(() => {
    const newId = ingredients.length > 0 ? Math.max(...ingredients.map(i => i.id)) + 1 : 1;
    setIngredients(prev => [
      ...prev,
      { id: newId, name: '', price: '', amountBought: 1, unitBought: 'kg', amountUsed: 0, unitUsed: 'g' }
    ]);
    
    // Scroll Logic: Wait for render then scroll to new item
    setTimeout(() => {
        newIngredientRef.current?.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'nearest',
            inline: 'nearest'
        });
        ingredientInputRef.current?.focus();
    }, 100);
  }, [ingredients]);

  const handleRemoveIngredient = useCallback((id: number) => {
    setIngredients(prev => prev.filter(item => item.id !== id));
  }, []);

  const handleUpdateIngredient = useCallback((id: number, field: keyof Ingredient, value: string | number) => {
    setIngredients(prev => prev.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    ));
  }, []);

  const handleLoadRecipe = (recipe: SavedRecipe) => {
    setIngredients(recipe.ingredients);
    setOtherCosts(recipe.otherCosts);
    setRecipeName(recipe.name);
  };

  const results = calculateTotals(ingredients, otherCosts, multiplier);

  // --- RENDER LOGIC BASED ON AUTH STATE ---

  if (!user) {
    return <Login onLogin={handleLogin} isDarkMode={isDarkMode} toggleTheme={toggleTheme} />;
  }

  if (user.isFirstAccess) {
    return <FirstAccess user={user} onComplete={handleLogin} isDarkMode={isDarkMode} toggleTheme={toggleTheme} />;
  }

  if (user.role === 'admin') {
    return <AdminDashboard adminUser={user} onLogout={handleLogout} isDarkMode={isDarkMode} toggleTheme={toggleTheme} />;
  }

  // Client App View
  return (
    <div className="min-h-screen pb-24 md:pb-12 bg-slate-50 dark:bg-bg-dark transition-colors duration-300">
      <Header isDarkMode={isDarkMode} toggleTheme={toggleTheme} />
      
      {/* Client Bar */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 py-2 px-4 flex justify-between items-center text-sm sticky top-[72px] z-10">
         <div className="flex items-center gap-2 text-secondary dark:text-slate-300">
            <UserIcon size={14} /> Olá, <strong>{user.name}</strong>
         </div>
         <button onClick={handleLogout} className="text-slate-400 hover:text-danger flex items-center gap-1 text-xs font-bold uppercase">
           Sair <LogOut size={12} />
         </button>
      </div>

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-8">
        
        {/* Actions */}
        <RecipeManager 
          userId={user.id}
          currentIngredients={ingredients}
          currentOtherCosts={otherCosts}
          onLoadRecipe={handleLoadRecipe}
        />

        {/* Ingredient Section */}
        <section>
          <div className="flex justify-between items-end mb-5 px-1">
            <div>
                <h2 className="text-base font-bold text-secondary dark:text-white flex items-center gap-2 uppercase tracking-wide">
                  <PieChart size={20} className="text-primary" /> 
                  {recipeName ? `Receita: ${recipeName}` : 'Nova Receita'}
                </h2>
                <p className="text-xs text-secondary-light dark:text-slate-400 font-medium mt-1">
                    {recipeName ? 'Edite os preços conforme necessário' : 'Adicione os itens da sua receita'}
                </p>
            </div>
          </div>

          <div className="space-y-4">
            {/* Desktop Header */}
            <div className="hidden md:flex gap-4 px-6 py-3 text-[11px] font-bold text-slate-500 dark:text-slate-500 uppercase tracking-widest bg-white dark:bg-slate-800 rounded-xl mb-3 border border-slate-200 dark:border-slate-700 shadow-sm">
              <div className="flex-grow">Produto</div>
              <div className="w-[340px] flex gap-4">
                 <div className="w-1/2 text-center border-r border-slate-200 dark:border-slate-700">Dados de Compra</div>
                 <div className="w-1/2 text-center">Dados de Uso</div>
              </div>
              <div className="w-[120px] text-right pr-12">Custo</div>
            </div>

            {ingredients.map((item, index) => (
              <IngredientRow 
                key={item.id} 
                ref={index === ingredients.length - 1 ? newIngredientRef : null}
                inputRef={index === ingredients.length - 1 ? ingredientInputRef : null}
                ingredient={item} 
                onUpdate={handleUpdateIngredient} 
                onRemove={handleRemoveIngredient} 
              />
            ))}

            {/* Empty State */}
            {ingredients.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 text-slate-400 dark:text-slate-600 bg-white dark:bg-slate-800/50 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700">
                <ChefHat size={56} className="mb-4 opacity-20" />
                <p className="text-base font-medium text-secondary dark:text-slate-300">Comece adicionando ingredientes</p>
                <p className="text-sm opacity-60 mb-6">ou carregue uma receita salva</p>
              </div>
            )}

            {/* Add Button - Dashed Style */}
            <button 
              onClick={handleAddIngredient}
              className="w-full py-4 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl flex items-center justify-center gap-2 text-slate-500 dark:text-slate-400 font-bold text-sm hover:border-primary hover:text-primary dark:hover:border-primary dark:hover:text-primary-light hover:bg-white dark:hover:bg-slate-800 transition-all group"
            >
              <div className="bg-slate-100 dark:bg-slate-700 rounded-full p-1 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                 <Plus size={18} />
              </div>
              ADICIONAR NOVO ITEM
            </button>
          </div>
        </section>

        {/* Summary Section */}
        <section className="pt-8 border-t border-slate-200 dark:border-slate-700">
          <SummaryCard 
            results={results}
            otherCosts={otherCosts}
            multiplier={multiplier}
            setOtherCosts={setOtherCosts}
            setMultiplier={setMultiplier}
          />
        </section>
      </main>
    </div>
  );
};

export default App;
