
import React, { useState } from 'react';
import { User, SubscriptionPlan } from '../types';
import { db, generateTempPassword, addDays, formatDate } from '../utils';
import { Users, UserPlus, LogOut, Search, RefreshCw, Key, Trash2, MoreVertical, X, Check, Eye, Phone, Sun, Moon } from 'lucide-react';

interface AdminDashboardProps {
  adminUser: User;
  onLogout: () => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ adminUser, onLogout, isDarkMode, toggleTheme }) => {
  const [users, setUsers] = useState<User[]>(db.getUsers().filter(u => u.role === 'client'));
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modals State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showRenewModal, setShowRenewModal] = useState<User | null>(null);
  const [showPasswordModal, setShowPasswordModal] = useState<{user: User, pass: string} | null>(null);
  
  // New User Form State
  const [newUser, setNewUser] = useState({ name: '', email: '', phone: '', plan: 'mensal' as SubscriptionPlan });

  const refreshList = () => {
    setUsers(db.getUsers().filter(u => u.role === 'client'));
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (users.find(u => u.email === newUser.email)) {
      alert('Email já cadastrado!');
      return;
    }

    const tempPass = generateTempPassword();
    const daysToAdd = newUser.plan === 'mensal' ? 30 : newUser.plan === 'trimestral' ? 90 : 365;
    const now = new Date();

    const createdUser: User = {
      id: crypto.randomUUID(),
      role: 'client',
      name: newUser.name,
      email: newUser.email,
      phone: newUser.phone,
      tempPassword: tempPass,
      isFirstAccess: true,
      subscription: {
        plan: newUser.plan,
        status: 'ativo',
        startDate: now.toISOString(),
        endDate: addDays(now, daysToAdd).toISOString()
      },
      createdAt: now.toISOString()
    };

    db.saveUser(createdUser);
    setShowCreateModal(false);
    setShowPasswordModal({ user: createdUser, pass: tempPass });
    setNewUser({ name: '', email: '', phone: '', plan: 'mensal' });
    refreshList();
  };

  const handleRenew = (user: User, plan: SubscriptionPlan) => {
    const daysToAdd = plan === 'mensal' ? 30 : plan === 'trimestral' ? 90 : 365;
    const now = new Date();
    const currentEnd = new Date(user.subscription?.endDate || now);
    const baseDate = currentEnd > now ? currentEnd : now;

    const updatedUser: User = {
      ...user,
      subscription: {
        plan,
        status: 'ativo',
        startDate: user.subscription?.startDate || now.toISOString(),
        endDate: addDays(baseDate, daysToAdd).toISOString()
      }
    };
    
    db.saveUser(updatedUser);
    setShowRenewModal(null);
    refreshList();
  };

  const handleResetPassword = (user: User) => {
    const tempPass = generateTempPassword();
    const updatedUser: User = {
      ...user,
      tempPassword: tempPass,
      isFirstAccess: true
    };
    db.saveUser(updatedUser);
    setShowPasswordModal({ user: updatedUser, pass: tempPass });
    refreshList();
  };

  const handleDelete = (user: User) => {
    const confirmText = prompt(`Digite EXCLUIR para confirmar a exclusão de ${user.name}:`);
    if (confirmText === 'EXCLUIR') {
      db.deleteUser(user.id);
      refreshList();
    }
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-bg-dark font-sans text-secondary dark:text-slate-200 transition-colors duration-300">
      {/* Admin Header */}
      <header className="bg-secondary dark:bg-bg-card text-white py-4 px-6 shadow-md transition-colors duration-300">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
             <div className="bg-primary p-2 rounded-lg"><Users size={20} /></div>
             <div>
               <h1 className="font-bold text-lg leading-none">Painel Administrativo</h1>
               <p className="text-xs text-slate-400">Gerenciamento de Clientes</p>
             </div>
          </div>
          <div className="flex items-center gap-4">
             {/* Theme Toggle */}
             <button 
               onClick={toggleTheme}
               className="bg-white/10 hover:bg-white/20 text-white p-2 rounded-lg transition-colors"
               title="Alternar Tema"
             >
               {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
             </button>

             <span className="text-sm font-medium hidden md:block">{adminUser.name}</span>
             <button onClick={onLogout} className="bg-white/10 hover:bg-white/20 p-2 rounded-lg transition-colors" title="Sair">
               <LogOut size={18} />
             </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6 space-y-8">
        
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-bg-card p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-between">
             <div>
                <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-bold">Total Clientes</p>
                <p className="text-3xl font-bold text-secondary dark:text-white">{users.length}</p>
             </div>
             <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-full text-blue-500"><Users /></div>
          </div>
          <div className="bg-white dark:bg-bg-card p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-between">
             <div>
                <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-bold">Assinaturas Ativas</p>
                <p className="text-3xl font-bold text-success">{users.filter(u => u.subscription?.status === 'ativo').length}</p>
             </div>
             <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-full text-success"><Check /></div>
          </div>
           <div className="bg-white dark:bg-bg-card p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-between">
             <div>
                <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-bold">Vencimentos (7 dias)</p>
                <p className="text-3xl font-bold text-warning">
                  {users.filter(u => {
                    if(!u.subscription?.endDate) return false;
                    const diff = new Date(u.subscription.endDate).getTime() - new Date().getTime();
                    const days = Math.ceil(diff / (1000 * 3600 * 24));
                    return days > 0 && days <= 7;
                  }).length}
                </p>
             </div>
             <div className="bg-orange-50 dark:bg-orange-900/20 p-3 rounded-full text-warning"><RefreshCw /></div>
          </div>
        </div>

        {/* Actions & List */}
        <div className="bg-white dark:bg-bg-card rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
           <div className="p-5 border-b border-slate-200 dark:border-slate-700 flex flex-col md:flex-row justify-between gap-4 items-center">
              <div className="relative w-full md:w-96">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                 <input 
                   type="text" 
                   placeholder="Buscar por nome ou email..."
                   value={searchTerm}
                   onChange={e => setSearchTerm(e.target.value)}
                   className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary dark:text-white"
                 />
              </div>
              <button 
                onClick={() => setShowCreateModal(true)}
                className="bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-xl font-bold flex items-center gap-2 shadow-md hover:shadow-lg transition-all"
              >
                <UserPlus size={18} /> Novo Cliente
              </button>
           </div>

           <div className="overflow-x-auto">
             <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 uppercase text-xs font-bold">
                  <tr>
                    <th className="px-6 py-4">Cliente</th>
                    <th className="px-6 py-4">Plano</th>
                    <th className="px-6 py-4">Vencimento</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {filteredUsers.map(user => {
                     const daysLeft = user.subscription?.endDate ? Math.ceil((new Date(user.subscription.endDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24)) : 0;
                     let statusColor = 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
                     if (daysLeft <= 0) statusColor = 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
                     else if (daysLeft <= 7) statusColor = 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';

                     return (
                       <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                         <td className="px-6 py-4">
                            <p className="font-bold text-secondary dark:text-white">{user.name}</p>
                            <p className="text-xs text-slate-400">{user.email}</p>
                            {user.phone && <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1"><Phone size={10} /> {user.phone}</p>}
                         </td>
                         <td className="px-6 py-4 capitalize">{user.subscription?.plan || '-'}</td>
                         <td className="px-6 py-4">
                            {formatDate(user.subscription?.endDate || '')} 
                            <span className="text-xs text-slate-400 ml-1">({daysLeft}d)</span>
                         </td>
                         <td className="px-6 py-4">
                            <span className={`px-2 py-1 rounded-full text-xs font-bold ${statusColor}`}>
                              {daysLeft > 0 ? 'Ativo' : 'Vencido'}
                            </span>
                         </td>
                         <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                               <button onClick={() => setShowRenewModal(user)} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg" title="Renovar">
                                  <RefreshCw size={18} />
                               </button>
                               <button onClick={() => handleResetPassword(user)} className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg" title="Resetar Senha">
                                  <Key size={18} />
                               </button>
                               <button onClick={() => handleDelete(user)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg" title="Excluir">
                                  <Trash2 size={18} />
                               </button>
                            </div>
                         </td>
                       </tr>
                     );
                  })}
                </tbody>
             </table>
           </div>
        </div>

      </main>

      {/* CREATE MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-bg-card w-full max-w-md rounded-2xl p-6 shadow-2xl">
             <h3 className="text-xl font-bold mb-4 dark:text-white">Novo Cliente</h3>
             <form onSubmit={handleCreateUser} className="space-y-4">
                <div>
                   <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">Nome Completo</label>
                   <input type="text" placeholder="Ex: Maria Silva" className="w-full p-3 border rounded-xl dark:bg-slate-800 dark:border-slate-600 dark:text-white" required value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} />
                </div>
                
                <div>
                   <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">Email</label>
                   <input type="email" placeholder="Ex: maria@email.com" className="w-full p-3 border rounded-xl dark:bg-slate-800 dark:border-slate-600 dark:text-white" required value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} />
                </div>

                <div>
                   <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">Telefone / WhatsApp</label>
                   <input type="tel" placeholder="Ex: (11) 99999-9999" className="w-full p-3 border rounded-xl dark:bg-slate-800 dark:border-slate-600 dark:text-white" value={newUser.phone} onChange={e => setNewUser({...newUser, phone: e.target.value})} />
                </div>

                <div>
                   <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">Plano de Assinatura</label>
                   <select className="w-full p-3 border rounded-xl dark:bg-slate-800 dark:border-slate-600 dark:text-white" value={newUser.plan} onChange={e => setNewUser({...newUser, plan: e.target.value as SubscriptionPlan})}>
                      <option value="mensal">Mensal (30 dias)</option>
                      <option value="trimestral">Trimestral (90 dias)</option>
                      <option value="anual">Anual (365 dias)</option>
                   </select>
                </div>

                <div className="flex gap-3 pt-2">
                   <button type="button" onClick={() => setShowCreateModal(false)} className="flex-1 p-3 bg-slate-100 rounded-xl font-bold text-slate-500 hover:bg-slate-200">Cancelar</button>
                   <button type="submit" className="flex-1 p-3 bg-primary text-white rounded-xl font-bold hover:bg-primary-hover">Criar Cliente</button>
                </div>
             </form>
          </div>
        </div>
      )}

      {/* RENEW MODAL */}
      {showRenewModal && (
         <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-bg-card w-full max-w-md rounded-2xl p-6 shadow-2xl">
              <h3 className="text-xl font-bold mb-2 dark:text-white">Renovar Assinatura</h3>
              <p className="text-sm text-slate-500 mb-6">Cliente: {showRenewModal.name}</p>
              
              <div className="space-y-3">
                 <button onClick={() => handleRenew(showRenewModal, 'mensal')} className="w-full p-4 border rounded-xl flex justify-between items-center hover:border-primary hover:bg-slate-50 dark:hover:bg-slate-800 dark:text-white">
                    <span className="font-bold">Mensal (+30 dias)</span>
                    <span className="text-slate-500">R$ 29,90</span>
                 </button>
                 <button onClick={() => handleRenew(showRenewModal, 'trimestral')} className="w-full p-4 border rounded-xl flex justify-between items-center hover:border-primary hover:bg-slate-50 dark:hover:bg-slate-800 dark:text-white">
                    <span className="font-bold">Trimestral (+90 dias)</span>
                    <span className="text-slate-500">R$ 79,90</span>
                 </button>
                 <button onClick={() => handleRenew(showRenewModal, 'anual')} className="w-full p-4 border rounded-xl flex justify-between items-center hover:border-primary hover:bg-slate-50 dark:hover:bg-slate-800 dark:text-white">
                    <span className="font-bold">Anual (+365 dias)</span>
                    <span className="text-slate-500">R$ 299,90</span>
                 </button>
              </div>
              <button onClick={() => setShowRenewModal(null)} className="mt-6 w-full p-3 text-slate-500 font-bold hover:bg-slate-100 rounded-xl">Cancelar</button>
            </div>
         </div>
      )}

      {/* PASSWORD MODAL */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
           <div className="bg-white dark:bg-bg-card w-full max-w-md rounded-2xl p-6 shadow-2xl text-center">
              <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                 <Key className="text-yellow-600" size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2 dark:text-white">Senha Temporária Gerada</h3>
              <p className="text-sm text-slate-500 mb-6">
                 Copie e envie para <strong>{showPasswordModal.user.name}</strong>.
                 Esta senha expira após o primeiro uso.
              </p>
              
              <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-600 mb-6">
                 <code className="text-2xl font-mono font-bold tracking-wider text-secondary dark:text-white select-all">
                   {showPasswordModal.pass}
                 </code>
              </div>

              <button onClick={() => setShowPasswordModal(null)} className="w-full p-3 bg-primary text-white rounded-xl font-bold">
                 Entendi, já copiei
              </button>
           </div>
        </div>
      )}

    </div>
  );
};
