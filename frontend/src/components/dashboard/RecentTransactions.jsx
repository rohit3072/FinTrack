import { Briefcase, House, ShoppingCart, Car, ShoppingBag, ArrowRight, Wallet } from "lucide-react";
import { Link } from "react-router-dom";
import { recentTransactions } from "../../data/mockData";
import { formatCurrency } from "../../utils/formatCurrency";
const icons = { Income:Briefcase, Housing:House, Food:ShoppingCart, Transport:Car, Shopping:ShoppingBag };
export default function RecentTransactions() {
 return <section className="h-full min-w-0 rounded-2xl border border-slate-800 bg-slate-900 p-6">
 <div className="mb-6 flex flex-wrap items-center justify-between gap-4"><div><h2 className="text-xl font-semibold text-white">Recent Transactions</h2><p className="mt-1 text-sm text-slate-400">Your latest financial activity</p></div><Link to="/transactions" className="flex items-center gap-2 text-sm font-medium text-emerald-400">View all <ArrowRight size={16}/></Link></div>
 <div className="overflow-x-auto"><table className="w-full whitespace-nowrap text-left"><thead><tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-500"><th className="pb-4 pr-4">Transaction</th><th className="pb-4 pr-4">Date</th><th className="pb-4 text-right">Amount</th></tr></thead><tbody>
 {recentTransactions.map(t=>{const Icon=icons[t.category]||Wallet; const income=t.type==="income";return <tr key={t.id} className="border-b border-slate-800/70 last:border-0 hover:bg-slate-800/40"><td className="py-4 pr-4"><div className="flex items-center gap-3"><div className={`rounded-xl p-3 ${income?"bg-emerald-500/10 text-emerald-400":"bg-rose-500/10 text-rose-400"}`}><Icon size={20}/></div><div><p className="text-sm font-medium text-white">{t.title}</p><p className="mt-1 text-xs text-slate-500">{t.category}</p></div></div></td><td className="py-4 pr-4 text-sm text-slate-400">{new Date(t.date+"T00:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short"})}</td><td className={`py-4 text-right text-sm font-semibold ${income?"text-emerald-400":"text-rose-400"}`}>{income?"+":"-"}{formatCurrency(t.amount)}</td></tr>})}
 </tbody></table></div></section>;
}
