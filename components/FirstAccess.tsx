
import React, { useState } from 'react';
import { Lock, Check, Shield, Sun, Moon } from 'lucide-react';
import { User } from '../types';
import { validatePassword, db } from '../utils';

interface FirstAccessProps {
  user: User;
  onComplete: (updatedUser: User) => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
}

export const FirstAccess: React.FC<FirstAccessProps> = ({ user, onComplete, isDarkMode, toggleTheme }) => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (newPassword !== confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }

    if (!validatePassword(newPassword)) {
      setError('A senha não atende aos requisitos de segurança.');
      return;
    }

    // Update user
    const updatedUser: User = {
      ...user,
      password: newPassword,
      tempPassword: undefined,
      isFirstAccess: false
    };

    db.saveUser(updatedUser);
    onComplete(updatedUser);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-bg-dark flex items-center justify-center p-4 relative transition-colors duration-300">
      
      {/* Theme Toggle Button */}
      <button 
        onClick={toggleTheme}
        className="absolute top-4 right-4 p-3 rounded-xl bg-white dark:bg-slate-800 shadow-md border border-slate-100 dark:border-slate-700 text-slate-500 dark:text-slate-300 hover:scale-105 transition-all z-10"
        title="Alternar Tema"
      >
        {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
      </button>

      <div className="bg-white dark:bg-bg-card max-w-md w-full rounded-2xl shadow-xl overflow-hidden border border-slate-200 dark:border-slate-700">
        <div className="p-8">
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <Shield className="text-primary" size={24} />
          </div>
          
          <h2 className="text-2xl font-bold text-secondary dark:text-white mb-2">Defina sua Senha</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">
            Olá, <strong>{user.name}</strong>! Por segurança, você precisa definir uma nova senha pessoal para continuar.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-secondary-light dark:text-slate-400 uppercase tracking-wide mb-2">Nova Senha</label>
              <input 
                type="password" 
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all dark:text-white"
                placeholder="••••••••"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-secondary-light dark:text-slate-400 uppercase tracking-wide mb-2">Confirme a Senha</label>
              <input 
                type="password" 
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all dark:text-white"
                placeholder="••••••••"
                required
              />
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700">
              <p className="text-xs font-bold text-secondary dark:text-white mb-2 uppercase">Requisitos:</p>
              <ul className="space-y-1 text-xs text-slate-500 dark:text-slate-400">
                <li className="flex items-center gap-2">
                  <Check size={12} className={newPassword.length >= 8 ? 'text-success' : 'text-slate-300'} /> 
                  Mínimo 8 caracteres
                </li>
                <li className="flex items-center gap-2">
                  <Check size={12} className={/[A-Z]/.test(newPassword) ? 'text-success' : 'text-slate-300'} /> 
                  Letra maiúscula
                </li>
                <li className="flex items-center gap-2">
                  <Check size={12} className={/[0-9]/.test(newPassword) ? 'text-success' : 'text-slate-300'} /> 
                  Número
                </li>
              </ul>
            </div>

            {error && (
              <div className="text-danger text-sm font-medium text-center">
                {error}
              </div>
            )}

            <button 
              type="submit"
              className="w-full bg-primary hover:bg-primary-hover text-white font-bold py-3.5 rounded-xl shadow-lg transition-all"
            >
              Salvar Nova Senha
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
