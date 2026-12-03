import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sun, Moon } from 'lucide-react';
import Sidebar from './Sidebar';
import Header from './Header';

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('fintrack-theme') === 'light' ? 'light' : 'dark'; } catch { return 'dark'; }
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('fintrack-theme', theme); } catch { /* storage unavailable */ }
    return () => { delete document.documentElement.dataset.theme; };
  }, [theme]);
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="min-h-screen min-w-0 lg:ml-64">
        <Header onMenuClick={() => setSidebarOpen(true)} />
        <main className="p-4 sm:p-6 lg:p-8">
          <div className="mb-5 flex justify-end">
            <button type="button" onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')} className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
              {theme === 'dark' ? <Sun size={18}/> : <Moon size={18}/>}
              {theme === 'dark' ? 'Light mode' : 'Dark mode'}
            </button>
          </div>
          <Outlet context={{ theme }} />
        </main>
      </div>
    </div>
  );
}
