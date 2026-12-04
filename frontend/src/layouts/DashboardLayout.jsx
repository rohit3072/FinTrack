import Notifications from "../pages/Notifications";
import { useEffect, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Sun, Moon, UserRound, LogOut, ChevronDown } from 'lucide-react';
import Sidebar from './Sidebar';
import Header from './Header';
import { getProfile, logoutSession } from '../services/authApi';

export default function DashboardLayout() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [profileError, setProfileError] = useState(false);
  const [menu, setMenu] = useState(false);
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    getProfile().then(data => { if (active) {setProfile(data); setProfileError(false);} }).catch(() => {if (active) setProfileError(true);});
    return () => {active = false;};
  }, [attempt]);
  async function signOut() {
    setBusy(true);
    const revoked = await logoutSession();
    if (!revoked) window.alert('Signed out locally. The server could not confirm token revocation.');
    navigate('/login', {replace:true});
  }
  const name = [profile?.first_name, profile?.last_name].filter(Boolean).join(' ') || profile?.username || 'Account';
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
        <Header onMenuClick={() => setSidebarOpen(true)} notifications={profile?.username && <Notifications key={profile.username} account={profile.username} />} />
        <main className="p-4 sm:p-6 lg:p-8">
          <div className="mb-5 flex flex-wrap justify-end gap-3">
            <button type="button" onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')} className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
              {theme === 'dark' ? <Sun size={18}/> : <Moon size={18}/>}
              {theme === 'dark' ? 'Light mode' : 'Dark mode'}
            </button>
            <div className="relative">
              <button type="button" aria-expanded={menu} onClick={() => setMenu(v => !v)} className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-sm text-slate-300"><UserRound size={18}/><span>{name}</span><ChevronDown size={16}/></button>
              {menu && <section className="absolute right-0 z-40 mt-2 w-64 max-w-[85vw] rounded-xl border border-slate-800 bg-slate-900 p-4 shadow-xl" aria-label="Account details">
                <p className="font-semibold break-words">{name}</p>
                {profile && <><p className="text-sm text-slate-400 break-all">@{profile.username}</p><p className="mt-2 text-sm text-slate-400 break-all">{profile.email}</p></>}
                {profileError && <button onClick={() => setAttempt(v => v+1)} className="text-sm text-emerald-400">Retry profile</button>}
                <button disabled={busy} onClick={signOut} className="mt-4 flex w-full items-center gap-2 rounded-lg border border-slate-800 px-3 py-2 text-sm text-rose-400 disabled:opacity-50"><LogOut size={16}/>{busy ? 'Signing out…' : 'Sign out'}</button>
              </section>}
            </div>
          </div>
          
          <Outlet context={{ theme, profile, setTheme, setProfile }} />
        </main>
      </div>
    </div>
  );
}
