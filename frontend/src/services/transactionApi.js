import { getSession, refreshSession, clearSession } from './authApi';
const base = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8003/api').replace(/\/+$/, '');
export async function listTransactions(signal) {
  const session = getSession();
  if (!session) throw new Error('Please sign in.');
  const send = token => fetch(`${base}/transactions/`, {signal, headers: {Authorization: `Bearer ${token}`}});
  let response = await send(session.access);
  if (response.status === 401) response = await send(await refreshSession());
  if (response.status === 401) clearSession();
  if (!response.ok) throw new Error(`Unable to load transactions (${response.status}).`);
  const data = await response.json();
  if (!Array.isArray(data)) throw new Error('Unexpected transaction response.');
  return data;
}

async function mutateTransaction(method, id, payload) {
  const session = getSession();
  if (!session) throw new Error('Please sign in.');
  const send = token => fetch(`${base}/transactions/${id == null ? "" : `${encodeURIComponent(id)}/`}`, {method, headers:{Authorization:`Bearer ${token}`, 'Content-Type':'application/json'}, body:payload === undefined ? undefined : JSON.stringify(payload)});
  let response = await send(session.access);
  if (response.status === 401) response = await send(await refreshSession());
  if (response.status === 401) clearSession();
  const data = await response.json().catch(()=>null);
  if (!response.ok) throw new Error(data && typeof data === 'object' ? Object.entries(data).map(([key,value])=>`${key}: ${Array.isArray(value)?value.join(' '):String(value)}`).join(' · ') : `Unable to save (${response.status}).`);
  return data;
}

export const createTransaction = payload => mutateTransaction("POST", null, payload);
export const updateTransaction = (id, payload) => mutateTransaction("PATCH", id, payload);
export const deleteTransaction = id => mutateTransaction("DELETE", id);
