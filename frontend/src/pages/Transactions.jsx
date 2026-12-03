import TransactionForm from '../components/transactions/TransactionForm';
import { useEffect, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Wallet, Plus, RefreshCw, ReceiptText, Pencil, Trash2 } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { listTransactions, deleteTransaction } from '../services/transactionApi';
import { getSession } from '../services/authApi';
const money = new Intl.NumberFormat('en-IN', {style:'currency', currency:'INR'});
const cents = value => Math.round(Number(value) * 100);
export default function Transactions() {
  const navigate = useNavigate();
  const [state, setState] = useState({rows:[], loading:true, error:''});
  const [params, setParams] = useSearchParams();
  const [showForm, setShowForm] = useState(() => params.get("add") === "1");
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [notice, setNotice] = useState('');
  const [query, setQuery] = useState('');
  const [type, setType] = useState('');
  const [category, setCategory] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [sort, setSort] = useState('newest');
  useEffect(() => { if (params.has("add")) setParams({}, {replace:true}); }, [params, setParams]);
  function clearFilters() {setQuery('');setType('');setCategory('');setFrom('');setTo('');setSort('newest');}

  async function confirmDelete() {
    if (!deleting || busy) return;
    setBusy(true); setDeleteError('');
    try { await deleteTransaction(deleting.id); setDeleting(null); setNotice('Transaction deleted.'); reload(); }
    catch(e) {setDeleteError(e.message);}
    finally {setBusy(false);}
  }
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    listTransactions(controller.signal).then(rows => {if (!controller.signal.aborted) setState({rows, loading:false, error:''});}).catch(error => {
      if (controller.signal.aborted) return;
      if (!getSession()) navigate('/login', {replace:true});
      else setState({rows:[], loading:false, error:error.message});
    });
    return () => controller.abort();
  }, [attempt, navigate]);
  function reload() {setState({rows:[], loading:true, error:''}); setAttempt(n => n+1);}
  const {rows, loading, error} = state;
  const income = rows.filter(r=>r.type==='income').reduce((sum,r)=>sum+cents(r.amount),0);
  const expense = rows.filter(r=>r.type==='expense').reduce((sum,r)=>sum+cents(r.amount),0);
  const categories = [...new Set(rows.map(r=>r.category))].sort((a,b)=>a.localeCompare(b));
  const invalidRange = Boolean(from && to && from > to);
  const term = query.trim().toLowerCase();
  const visible = rows.filter(r=>!invalidRange && (!term || [r.title,r.category,r.description].some(v=>String(v??'').toLowerCase().includes(term))) && (!type || r.type===type) && (!category || r.category===category) && (!from || r.date>=from) && (!to || r.date<=to)).sort((a,b)=>{
    if(sort==='highest') return cents(b.amount)-cents(a.amount);
    if(sort==='lowest') return cents(a.amount)-cents(b.amount);
    return sort==='oldest'?a.date.localeCompare(b.date):b.date.localeCompare(a.date);
  });
  const fieldClass = 'w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-sm outline-none focus:border-emerald-500';
  return <section className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-4"><div><h1 className="text-3xl font-bold">Transactions</h1><p className="mt-2 text-slate-400">Track your income and expenses in one place.</p></div><div className="flex flex-wrap gap-2"><button onClick={reload} disabled={loading} className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm disabled:opacity-50"><RefreshCw size={16}/> Refresh</button><button onClick={()=>{setEditing(null);setShowForm(true);}} className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white"><Plus size={18}/> Add transaction</button></div></div>
    {notice && <div role="status" className="flex justify-between rounded-xl border border-emerald-500/40 p-3 text-emerald-400">{notice}<button onClick={()=>setNotice('')} aria-label="Dismiss notification">×</button></div>}
    <div className="grid gap-4 sm:grid-cols-3">{[{label:'Total income',value:income,Icon:ArrowDownLeft,color:'text-emerald-400'},{label:'Total expenses',value:expense,Icon:ArrowUpRight,color:'text-rose-400'},{label:'Net balance',value:income-expense,Icon:Wallet,color:'text-blue-400'}].map(({label,value,Icon:Symbol,color})=><article key={label} className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900 p-5"><div className="flex items-center justify-between gap-2 text-sm text-slate-400">{label}<Symbol className={color} size={22}/></div><p className="mt-4 break-words text-2xl font-bold">{loading||error?'—':money.format(value/100)}</p><p className="mt-2 text-xs text-slate-400">All recorded transactions</p></article>)}</div>
    <div className="rounded-2xl border border-slate-800 bg-slate-900"><div className="flex items-center justify-between gap-3 border-b border-slate-800 p-5"><h2 className="text-lg font-semibold">Transaction history</h2><span className="text-sm text-slate-400">{loading||error?'':`${visible.length} of ${rows.length} records`}</span></div>
    {!loading && !error && <div className="space-y-3 border-b border-slate-800 p-5">
      <div className="flex items-center justify-between gap-3"><h3 className="font-semibold">Search and filters</h3><button onClick={clearFilters} className="text-sm text-emerald-400">Clear all</button></div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <label className="space-y-1 text-sm text-slate-400"><span>Search</span><input className={fieldClass} type="search" placeholder="Title, category or notes" value={query} onChange={e=>setQuery(e.target.value)}/></label>
        <label className="space-y-1 text-sm text-slate-400"><span>Type</span><select className={fieldClass} value={type} onChange={e=>setType(e.target.value)}><option value="">All types</option><option value="income">Income</option><option value="expense">Expense</option></select></label>
        <label className="space-y-1 text-sm text-slate-400"><span>Category</span><select className={fieldClass} value={category} onChange={e=>setCategory(e.target.value)}><option value="">All categories</option>{category && !categories.includes(category) && <option value={category}>{category}</option>}{categories.map(c=><option key={c} value={c}>{c}</option>)}</select></label>
        <label className="space-y-1 text-sm text-slate-400"><span>From date</span><input className={fieldClass} type="date" value={from} onChange={e=>setFrom(e.target.value)}/></label>
        <label className="space-y-1 text-sm text-slate-400"><span>To date</span><input className={fieldClass} type="date" value={to} onChange={e=>setTo(e.target.value)}/></label>
        <label className="space-y-1 text-sm text-slate-400"><span>Sort by</span><select className={fieldClass} value={sort} onChange={e=>setSort(e.target.value)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="highest">Highest amount</option><option value="lowest">Lowest amount</option></select></label>
      </div>{invalidRange && <p role="alert" className="text-sm text-rose-400">From date must not be after To date.</p>}
    </div>}
    {loading?<p role="status" className="p-10 text-center text-slate-400">Loading transactions…</p>:error?<div role="alert" className="p-10 text-center"><p className="text-rose-400">{error}</p><button onClick={reload} className="mt-4 text-emerald-400">Try again</button></div>:rows.length===0?<div className="flex flex-col items-center gap-3 px-5 py-16 text-center"><div className="rounded-2xl bg-slate-800 p-4 text-emerald-400"><ReceiptText size={32}/></div><h3 className="text-xl font-semibold">No transactions yet</h3><p className="max-w-sm text-sm text-slate-400">Your financial history will appear here once you add your first income or expense.</p><button onClick={()=>{setEditing(null);setShowForm(true);}} className="rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white">Add your first transaction</button></div>:visible.length===0?<div className="p-12 text-center"><h3 className="font-semibold">No matching transactions</h3><p className="mt-2 text-sm text-slate-400">Try changing your search or filters.</p><button onClick={clearFilters} className="mt-4 text-emerald-400">Clear all filters</button></div>:<div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="text-slate-400"><tr>{['Transaction','Category','Date','Type','Amount','Actions'].map(h=><th key={h} className="whitespace-nowrap px-5 py-4 font-medium">{h}</th>)}</tr></thead><tbody>{visible.map(r=><tr key={r.id} className="border-t border-slate-800"><td className="px-5 py-4"><div className="flex items-center gap-3"><span className={r.type==='income'?'text-emerald-400':'text-rose-400'}>{r.type==='income'?<ArrowDownLeft size={19}/>:<ArrowUpRight size={19}/>}</span><span className="font-medium">{r.title}</span></div></td><td className="px-5 py-4"><span className="rounded-lg bg-slate-800 px-2 py-1 text-slate-300">{r.category}</span></td><td className="whitespace-nowrap px-5 py-4 text-slate-400">{r.date}</td><td className="px-5 py-4 capitalize text-slate-300">{r.type}</td><td className={`whitespace-nowrap px-5 py-4 font-semibold ${r.type==='income'?'text-emerald-400':'text-rose-400'}`}>{r.type==='income'?'+':'−'}{money.format(Number(r.amount))}</td><td className="whitespace-nowrap px-5 py-4"><div className="flex gap-2"><button aria-label={`Edit ${r.title}`} title="Edit" onClick={()=>{setEditing(r);setShowForm(true);}} className="rounded-lg border border-slate-800 p-2 text-blue-400"><Pencil size={16}/></button><button aria-label={`Delete ${r.title}`} title="Delete" onClick={()=>{setDeleteError('');setDeleting(r);}} className="rounded-lg border border-slate-800 p-2 text-rose-400"><Trash2 size={16}/></button></div></td></tr>)}</tbody></table></div>}
    </div>
    {showForm && <TransactionForm transaction={editing} onClose={()=>setShowForm(false)} onSaved={()=>{setNotice(editing?'Transaction updated.':'Transaction added.');setShowForm(false); reload();}}/>}
    {deleting && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4" onKeyDown={e=>{if(e.key==='Escape'&&!busy)setDeleting(null);}}><div role="alertdialog" aria-modal="true" aria-labelledby="delete-title" className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6"><h2 id="delete-title" className="text-xl font-bold">Delete transaction?</h2><p className="mt-3 text-slate-400">Delete {deleting.title} ({money.format(Number(deleting.amount))})? This cannot be undone.</p>{deleteError&&<p role="alert" className="mt-3 text-rose-400">{deleteError}</p>}<div className="mt-6 flex justify-end gap-2"><button autoFocus disabled={busy} onClick={()=>setDeleting(null)} className="rounded-xl border border-slate-800 px-4 py-3">Cancel</button><button disabled={busy} onClick={confirmDelete} className="rounded-xl bg-rose-600 px-4 py-3 font-semibold text-white disabled:opacity-50">{busy?'Deleting…':'Delete'}</button></div></div></div>}
  </section>;
}
