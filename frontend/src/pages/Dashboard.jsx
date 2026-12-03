import { useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import { Wallet, TrendingUp, TrendingDown, Plus, RefreshCw } from 'lucide-react';
import IncomeExpenseChart from '../components/dashboard/IncomeExpenseChart';
import SpendingChart from '../components/dashboard/SpendingChart';
import { listTransactions } from '../services/transactionApi';
import { getSession } from '../services/authApi';
const money = new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'});
const cents = r => Math.round(Number(r.amount)*100);
const sum = (rows,type) => rows.filter(r=>r.type===type).reduce((n,r)=>n+cents(r),0)/100;
const monthKey = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
const palette=['#10b981','#3b82f6','#a855f7','#eab308','#ec4899','#06b6d4','#f97316'];
export default function Dashboard(){
 const {profile}=useOutletContext(); const navigate=useNavigate();
 const [state,setState]=useState({rows:[],loading:true,error:''}); const [attempt,setAttempt]=useState(0);
 useEffect(()=>{const controller=new AbortController();listTransactions(controller.signal).then(rows=>{if(!controller.signal.aborted)setState({rows,loading:false,error:''});}).catch(e=>{if(controller.signal.aborted)return;if(!getSession())navigate('/login',{replace:true});else setState({rows:[],loading:false,error:e.message});});return ()=>controller.abort();},[attempt,navigate]);
 const reload=()=>{setState({rows:[],loading:true,error:''});setAttempt(n=>n+1);};
 const {rows,loading,error}=state; const now=new Date(); const current=monthKey(now); const monthly=rows.filter(r=>r.date.slice(0,7)===current);
 const months=Array.from({length:6},(_,i)=>new Date(now.getFullYear(),now.getMonth()-5+i,1));
 const monthlyCashFlow={labels:months.map(d=>d.toLocaleDateString('en-IN',{month:'short',year:'2-digit'})),income:months.map(d=>sum(rows.filter(r=>r.date.slice(0,7)===monthKey(d)),'income')),expenses:months.map(d=>sum(rows.filter(r=>r.date.slice(0,7)===monthKey(d)),'expense'))};
 const categories=new Map(); for(const r of monthly.filter(r=>r.type==='expense')) categories.set(r.category,(categories.get(r.category)||0)+cents(r));
 const spendingCategories=[...categories].sort((a,b)=>b[1]-a[1]).map(([name,value],i)=>({name,amount:value/100,color:palette[i%palette.length]}));
 const recent=[...rows].sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id).slice(0,5);
 return <section className="space-y-6">
 <div className="flex flex-wrap items-center justify-between gap-4"><div><h1 className="text-3xl font-bold">{profile?`Welcome, ${profile.first_name||profile.username}!`:'Financial overview'}</h1><p className="mt-2 text-slate-400">Your recorded finances · {now.toLocaleDateString('en-IN',{month:'long',year:'numeric'})}</p></div><div className="flex flex-wrap gap-2"><button onClick={reload} disabled={loading} className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm"><RefreshCw size={16}/>Refresh</button><Link to="/transactions?add=1" className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white"><Plus size={18}/>Add transaction</Link></div></div>
 {loading?<p role="status" className="text-slate-400">Loading your finances…</p>:error?<div role="alert" className="rounded-xl border border-slate-800 p-5 text-rose-400">{error} <button onClick={reload} className="ml-3 text-emerald-400">Retry</button></div>:<>
 <div className="grid gap-4 sm:grid-cols-3">{[{title:'Total balance',value:sum(rows,'income')-sum(rows,'expense'),Icon:Wallet,color:'text-blue-400',note:'All recorded transactions'},{title:'Monthly income',value:sum(monthly,'income'),Icon:TrendingUp,color:'text-emerald-400',note:'Current calendar month'},{title:'Monthly expenses',value:sum(monthly,'expense'),Icon:TrendingDown,color:'text-rose-400',note:'Current calendar month'}].map(({title,value,Icon:Symbol,color,note})=><article key={title} className="rounded-2xl border border-slate-800 bg-slate-900 p-5"><div className="flex items-center justify-between text-sm text-slate-400">{title}<Symbol size={22} className={color}/></div><p className="mt-4 break-words text-2xl font-bold">{money.format(value)}</p><p className="mt-2 text-xs text-slate-400">{note}</p></article>)}</div>
 <div className="grid gap-5 xl:grid-cols-3"><div className="min-w-0 xl:col-span-2"><IncomeExpenseChart monthlyCashFlow={monthlyCashFlow}/></div><div className="min-w-0">{spendingCategories.length?<SpendingChart spendingCategories={spendingCategories}/>:<div className="h-full rounded-2xl border border-slate-800 bg-slate-900 p-6"><h2 className="text-xl font-semibold">Spending breakdown</h2><p className="mt-4 text-slate-400">No expenses recorded this month.</p></div>}</div></div>
 <div className="grid gap-5 xl:grid-cols-3"><div className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900 p-5 xl:col-span-2"><div className="flex justify-between gap-3"><h2 className="text-xl font-semibold">Recent transactions</h2><Link to="/transactions" className="text-sm text-emerald-400">View all</Link></div>{recent.length?recent.map(r=><div key={r.id} className="flex items-center justify-between gap-3 border-b border-slate-800 py-4"><div className="min-w-0"><p className="break-words font-medium">{r.title}</p><p className="text-xs text-slate-400">{r.category} · {r.date}</p></div><span className={`shrink-0 font-semibold ${r.type==='income'?'text-emerald-400':'text-rose-400'}`}>{r.type==='income'?'+':'−'}{money.format(Number(r.amount))}</span></div>):<p className="py-8 text-slate-400">No transactions yet.</p>}</div><div className="rounded-2xl border border-slate-800 bg-slate-900 p-5"><h2 className="text-xl font-semibold">Savings goals</h2><p className="mt-3 text-sm text-slate-400">Savings goal tracking will be available in V2.0.</p></div></div>
 </>}
 </section>;
}
