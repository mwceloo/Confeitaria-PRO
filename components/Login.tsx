
import React, { useState } from 'react';
import { Cake, Lock, Mail, ArrowRight, Sun, Moon } from 'lucide-react';
import { db } from '../utils';
import { User } from '../types';

interface LoginProps {
  onLogin: (user: User) => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin, isDarkMode, toggleTheme }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const users = db.getUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    // Check password (including temp password)
    // Note: In a real app, passwords would be hashed.
    if (user && (user.password === password || user.tempPassword === password)) {
      onLogin(user);
    } else {
      setError('Credenciais inválidas. Tente novamente.');
    }
  };

  return (
    <div className="min-h-screen bg-bg-secondary dark:bg-bg-dark flex items-center justify-center p-4 relative transition-colors duration-300">
      
      {/* Theme Toggle Button */}
      <button 
        onClick={toggleTheme}
        className="absolute top-4 right-4 p-3 rounded-xl bg-white dark:bg-slate-800 shadow-md border border-slate-100 dark:border-slate-700 text-slate-500 dark:text-slate-300 hover:scale-105 transition-all z-10"
        title="Alternar Tema"
      >
        {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
      </button>

      <div className="bg-white dark:bg-bg-card max-w-md w-full rounded-2xl shadow-xl overflow-hidden border border-slate-200 dark:border-slate-700">
        
        <div className="bg-primary p-8 text-center">
          <div className="bg-white/20 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
            <Cake size={32} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Confeitaria Pro</h1>
          <p className="text-primary-light/80 text-sm mt-1">Gestão Inteligente de Custos</p>
        </div>

        <div className="p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-secondary-light dark:text-slate-400 uppercase tracking-wide mb-2">Email ou Usuário</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="text" 
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all dark:text-white"
                  placeholder="admin ou seu@email.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-secondary-light dark:text-slate-400 uppercase tracking-wide mb-2">Senha</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="password" 
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all dark:text-white"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 text-danger text-sm p-3 rounded-lg font-medium text-center">
                {error}
              </div>
            )}

            <button 
              type="submit"
              className="w-full bg-primary hover:bg-primary-hover text-white font-bold py-3.5 rounded-xl shadow-lg shadow-primary/30 transition-all flex items-center justify-center gap-2 hover:-translate-y-0.5"
            >
              Entrar <ArrowRight size={18} />
            </button>
          </form>
          
          <div className="mt-6 text-center">
             <p className="text-xs text-slate-400">
               Problemas no acesso? Contate o administrador.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};
