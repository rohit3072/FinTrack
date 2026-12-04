import { useEffect, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend } from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { listTransactions } from '../services/transactionApi';
import { getSession } from '../services/authApi';
ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);
const money = new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'});
const dateKey = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const cents = r => Math.round(Number(r.amount)*100);
const sum = (rows,type) => rows.filter(r=>r.type===type).reduce((a,r)=>a+cents(r),0);
const palette=['#10b981','#3b82f6','#a855f7','#eab308','#ec4899','#06b6d4','#f97316'];
const panel='rounded-2xl border border-slate-800 bg-slate-900 p-5 min-w-0';
const field='rounded-lg border border-slate-800 bg-slate-900 px-3 py-2';
export default function Analytics(){
 const navigate=useNavigate(); const {theme}=useOutletContext();
 const [state,setState]=useState({rows:[],loading:true,error:''}); const [attempt,setAttempt]=useState(0);
 const [period,setPeriod]=useState('year'); const [from,setFrom]=useState(()=>dateKey(new Date(new Date().getFullYear(),0,1))); const [to,setTo]=useState(()=>dateKey(new Date()));
 useEffect(()=>{const c=new AbortController();listTransactions(c.signal).then(rows=>{if(!c.signal.aborted)setState({rows,loading:false,error:''});}).catch(e=>{if(c.signal.aborted)return;if(!getSession())navigate('/login',{replace:true});else setState({rows:[],loading:false,error:e.message});});return()=>c.abort();},[attempt,navigate]);
 const reload=()=>{setState({rows:[],loading:true,error:''});setAttempt(n=>n+1);};
 const now=new Date(); const today=dateKey(now); const start=period==='month'?dateKey(new Date(now.getFullYear(),now.getMonth(),1)):period==='year'?dateKey(new Date(now.getFullYear(),0,1)):from; const end=period==='custom'?to:today;
 const valid=Boolean(start&&end&&start<=end); const rows=valid?state.rows.filter(r=>r.date>=start&&r.date<=end):[];
 const income=sum(rows,'income'), expense=sum(rows,'expense'), net=income-expense; const rate=income?net/income*100:null;
 const cats=new Map(); const buckets=new Map(); const yearly=valid&&Number(end.slice(0,4))-Number(start.slice(0,4))>=3;
 for(const r of rows){if(r.type==='expense')cats.set(r.category,(cats.get(r.category)||0)+cents(r));const k=r.date.slice(0,yearly?4:7);const b=buckets.get(k)||[0,0];b[r.type==='income'?0:1]+=cents(r);buckets.set(k,b);}
 const categories=[...cats].sort((a,b)=>b[1]-a[1]); const keys=[...buckets.keys()].sort(); const ink=theme==='light'?'#475569':'#94a3b8';
 const options={responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{color:ink}},tooltip:{callbacks:{label:c=>`${c.dataset.label||c.label}: ${money.format(Number(c.raw))}`}}}};
 const bar={labels:keys,datasets:[{label:'Income',data:keys.map(k=>buckets.get(k)[0]/100),backgroundColor:'#10b981',borderRadius:5},{label:'Expenses',data:keys.map(k=>buckets.get(k)[1]/100),backgroundColor:'#f43f5e',borderRadius:5}]};
 const doughnut={labels:categories.map(c=>c[0]),datasets:[{data:categories.map(c=>c[1]/100),backgroundColor:categories.map((_,i)=>palette[i%palette.length]),borderWidth:0}]};
 return <section className="space-y-6"><div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-3xl font-bold">Financial analytics</h1><p className="mt-2 text-slate-400">Understand your recorded income and spending.</p></div><button className={field} onClick={reload} disabled={state.loading}>Refresh</button></div>
 <div className={panel}><div className="flex flex-wrap items-end gap-3"><label className="flex flex-col gap-2 text-sm">Period<select className={field} value={period} onChange={e=>setPeriod(e.target.value)}><option value="month">This month</option><option value="year">This year</option><option value="custom">Custom range</option></select></label>{period==='custom'&&<><label className="flex flex-col gap-2 text-sm">From<input type="date" className={field} value={from} onChange={e=>setFrom(e.target.value)}/></label><label className="flex flex-col gap-2 text-sm">To<input type="date" className={field} value={to} onChange={e=>setTo(e.target.value)}/></label></>}<p className="text-sm text-slate-400">{start} to {end}</p></div></div>
 {state.loading?<p role="status">Loading analytics…</p>:state.error?<p role="alert" className="text-rose-400">{state.error}</p>:!valid?<p role="alert" className="text-rose-400">Select a valid date range.</p>:<>
 <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[['Income',money.format(income/100),'text-emerald-400'],['Expenses',money.format(expense/100),'text-rose-400'],['Net cash flow',money.format(net/100),net>=0?'text-emerald-400':'text-rose-400'],['Savings rate',rate===null?'N/A':`${rate.toFixed(1)}%`,'text-blue-400']].map(([label,value,color])=><article className={panel} key={label}><p className="text-sm text-slate-400">{label}</p><p className={`mt-3 break-words text-2xl font-bold ${color}`}>{value}</p></article>)}</div>
 <div className="grid gap-5 xl:grid-cols-3"><article className={`${panel} xl:col-span-2`}><h2 className="text-xl font-semibold">Income vs expenses</h2><p className="text-sm text-slate-400">{yearly?'Yearly':'Monthly'} totals · periods with recorded activity</p>{keys.length?<div className="mt-4 h-80"><Bar data={bar} options={{...options,scales:{x:{ticks:{color:ink}},y:{beginAtZero:true,ticks:{color:ink},grid:{color:theme==='light'?'#e2e8f0':'#334155'}}}}}/></div>:<p className="py-12 text-slate-400">No transactions in this period.</p>}</article><article className={panel}><h2 className="text-xl font-semibold">Spending breakdown</h2>{categories.length?<div className="mt-4 h-80"><Doughnut data={doughnut} options={{...options,cutout:'65%',plugins:{...options.plugins,legend:{position:'bottom',labels:{color:ink}}}}}/></div>:<p className="py-12 text-slate-400">No expenses in this period.</p>}</article></div>
 <div className="grid gap-5 lg:grid-cols-2"><article className={panel}><h2 className="text-xl font-semibold">Highest spending categories</h2>{categories.length?categories.map(([name,value],i)=><div key={name} className="mt-4"><div className="flex justify-between gap-3 text-sm"><span>{name}</span><span>{money.format(value/100)} · {(value/expense*100).toFixed(1)}%</span></div><div className="mt-2 h-2 rounded-full bg-slate-800"><div className="h-2 rounded-full" style={{width:`${value/expense*100}%`,backgroundColor:palette[i%palette.length]}}/></div></div>):<p className="mt-4 text-slate-400">No categories to display.</p>}</article><article className={panel}><h2 className="text-xl font-semibold">Financial performance</h2><p className="mt-4">{rows.length} recorded transactions</p><p className="mt-3 text-slate-400">{!rows.length?'Add transactions to see your financial performance.':net>0?'Recorded income exceeds expenses.':net<0?'Recorded expenses exceed income.':'Recorded income and expenses are equal.'}</p><p className="mt-3 text-sm text-slate-400">Savings rate is net cash flow divided by income, not actual savings deposits. It is unavailable when income is zero.</p></article></div></>}
 </section>;
}
