import React from 'react';
import { Cake, Moon, Sun } from 'lucide-react';

interface HeaderProps {
  isDarkMode: boolean;
  toggleTheme: () => void;
}

export const Header: React.FC<HeaderProps> = ({ isDarkMode, toggleTheme }) => {
  return (
    <header className="bg-primary dark:bg-bg-card border-b border-primary-hover dark:border-slate-700 sticky top-0 z-20 shadow-md transition-colors duration-300">
      <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
        
        {/* Logo Section */}
        <div className="flex items-center gap-3">
          <div className="bg-white/20 dark:bg-white/10 p-2 rounded-xl backdrop-blur-sm shadow-inner">
            <Cake size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight leading-none">
              Confeitaria Pro
            </h1>
            <p className="text-[11px] text-white/80 font-medium uppercase tracking-widest mt-0.5">
              Precificação Inteligente
            </p>
          </div>
        </div>

        {/* Theme Toggle */}
        <button 
          onClick={toggleTheme}
          className="bg-white/10 hover:bg-white/20 text-white p-2.5 rounded-xl transition-all active:scale-95"
          aria-label="Alternar Tema"
        >
          {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>

      </div>
    </header>
  );
};