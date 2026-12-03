import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { getSession, getProfile } from '../../services/authApi';
export default function ProtectedRoute() {
  const [status, setStatus] = useState('checking');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    if (!getSession()) return;
    getProfile().then(() => { if (active) setStatus('ready'); }).catch(() => { if (active) setStatus(getSession() ? 'error' : 'signed-out'); });
    return () => { active = false; };
  }, [attempt]);
  useEffect(() => {
    if (status !== 'ready') return;
    let active = true;
    const timer = setInterval(() => { getProfile().catch(() => { if (active && !getSession()) setStatus('signed-out'); }); }, 60000);
    return () => { active = false; clearInterval(timer); };
  }, [status]);
  if (!getSession() || status === 'signed-out') return <Navigate to="/login" replace />;
  if (status === 'ready') return <Outlet />;
  return <main className="min-h-screen grid place-items-center bg-slate-950 text-slate-300"><div className="text-center p-6">{status === 'error' ? <><p>Unable to verify your session. Check your backend connection.</p><button className="mt-4 rounded bg-emerald-600 px-4 py-2 text-white" onClick={() => {setStatus('checking');setAttempt(v=>v+1);}}>Retry</button></> : <p>Verifying your session…</p>}</div></main>;
}
