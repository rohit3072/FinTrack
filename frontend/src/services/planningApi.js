import {getSession,refreshSession,clearSession} from './authApi';
const base=(import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8003/api').replace(/\/+$/, '');
export async function planning(path,method='GET',body){
 const session=getSession(); if(!session) throw new Error('Please sign in.');
 const send=token=>fetch(`${base}/planning/${path}/`,{method,headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});
 let r=await send(session.access); if(r.status===401)r=await send(await refreshSession()); if(r.status===401)clearSession();
 const data=await r.json().catch(()=>null); if(!r.ok)throw new Error(data?JSON.stringify(data):`Request failed (${r.status})`); return data;
}
