import React from 'react';
import { useApp } from './context/AppContext';
import AdminDashboardPage from './pages/AdminDashboardPage';

export default function AdminApp() {
  const { toast } = useApp();

  return (
    <div className="min-h-screen bg-zinc-100 text-zinc-900">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-5">
          <div className={`px-4 py-3 rounded-xl shadow-2xl border text-xs font-bold flex items-center gap-2.5 text-white ${
            toast.type === 'error'
              ? 'bg-zinc-900 border-zinc-700 shadow-zinc-950/40 border-l-4 border-l-zinc-400'
              : toast.type === 'info'
              ? 'bg-zinc-900 border-zinc-700 shadow-zinc-950/40 text-zinc-200'
              : 'bg-black border-zinc-800 shadow-zinc-950/50 text-white border-l-4 border-l-white'
          }`}>
            <span className={`w-2 h-2 rounded-full ${toast.type === 'error' ? 'bg-zinc-400' : 'bg-white'}`}></span>
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      <AdminDashboardPage standalone />
    </div>
  );
}
