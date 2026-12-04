const base = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8003/api').replace(/\/+$/, '');
const key = 'fintrack-session';
let session = null;
try { session = JSON.parse(sessionStorage.getItem(key)); } catch { /* unavailable storage */ }
if (typeof session?.access !== 'string' || typeof session?.refresh !== 'string') session = null;
export function saveSession(tokens) {
  if (typeof tokens?.access !== 'string' || typeof tokens?.refresh !== 'string') throw new Error('Invalid login response.');
  session = {access: tokens.access, refresh: tokens.refresh};
  try { sessionStorage.setItem(key, JSON.stringify(session)); } catch { /* memory fallback */ }
}
export function getSession() { return session; }
export function clearSession() { session = null; try { sessionStorage.removeItem(key); } catch { /* unavailable storage */ } }
let pending = null;
export function refreshSession() {
  if (pending) return pending;
  const original = session;
  if (!original) return Promise.reject(new Error('Please sign in.'));
  pending = authRequest('refresh', {refresh: original.refresh}).then(tokens => {
    if (session !== original) throw new Error('Session changed.');
    saveSession({access: tokens.access, refresh: tokens.refresh || original.refresh});
    return session.access;
  }).catch(err => { if (session === original && (err.status === 401 || err.status === 400)) clearSession(); throw err; }).finally(() => { pending = null; });
  return pending;
}
export async function getProfile() {
  if (!session) throw new Error('Please sign in.');
  const request = token => fetch(`${base}/auth/profile/`, {headers:{Authorization:`Bearer ${token}`}});
  let response = await request(session.access);
  if (response.status === 401) response = await request(await refreshSession());
  if (response.status === 401) clearSession();
  if (!response.ok) throw new Error(`Profile request failed (${response.status}).`);
  return response.json();
}
function describe(value) {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.map(describe).join(' ');
  if (value && typeof value === 'object') return Object.entries(value).map(([key,val]) => `${key === 'detail' || key === 'non_field_errors' ? '' : key.replaceAll('_',' ') + ': '}${describe(val)}`).join(' ');
  return '';
}
export async function authRequest(endpoint, payload) {
  let response;
  try {
    response = await fetch(`${base}/auth/${endpoint}/`, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload)});
  } catch { throw new Error('Cannot connect to FinTrack. Check that the backend is running on port 8003.'); }
  const data = await response.json().catch(() => null);
  if (!response.ok) { const error = new Error(describe(data) || `Request failed (${response.status}).`); error.status = response.status; throw error; }
  return data;
}

export async function logoutSession() {
  try {
    if (pending) await pending;
    if (!session) return true;
    const send = () => fetch(`${base}/auth/logout/`, {method:'POST', headers:{'Content-Type':'application/json', Authorization:`Bearer ${session.access}`}, body:JSON.stringify({refresh:session.refresh})});
    let response = await send();
    if (response.status === 401) { await refreshSession(); response = await send(); }
    return response.ok;
  } catch { return false; } finally { clearSession(); }
}

export async function updateAccount(endpoint, payload, method='POST') {
 if (!session) throw new Error('Please sign in.');
 const send=token=>fetch(`${base}/auth/${endpoint}/`,{method,headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify(payload)});
 let response=await send(session.access); if(response.status===401) response=await send(await refreshSession());
 const data=await response.json().catch(()=>null); if(!response.ok) throw new Error(describe(data)||`Request failed (${response.status}).`); return data;
}
