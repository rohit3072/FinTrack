import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { useOutletContext } from 'react-router-dom';
import { spendingCategories } from '../../data/mockData';
import { formatCurrency } from '../../utils/formatCurrency';
ChartJS.register(ArcElement, Tooltip, Legend);
export default function SpendingChart() {
 const { theme } = useOutletContext();
 const total = spendingCategories.reduce((sum,c)=>sum+c.amount,0);
 const data = {labels:spendingCategories.map(c=>c.name),datasets:[{data:spendingCategories.map(c=>c.amount),backgroundColor:spendingCategories.map(c=>c.color),borderWidth:4,borderColor:theme==='light'?'#ffffff':'#0f172a',hoverOffset:8}]};
 const options = {responsive:true,maintainAspectRatio:false,cutout:'76%',plugins:{legend:{display:false},tooltip:{backgroundColor:'#1e293b',padding:12,cornerRadius:10,callbacks:{label:c=>`${c.label}: ${formatCurrency(c.raw)} (${total?(c.raw/total*100).toFixed(1):'0.0'}%)`}}}};
 return <div className="h-full min-w-0 rounded-2xl border border-slate-800 bg-slate-900 p-6"><h2 className="text-xl font-semibold text-white">Spending Breakdown</h2><p className="mt-1 text-sm text-slate-400">Expenses by category</p><div className="relative mx-auto mt-5 h-56 w-full"><Doughnut data={data} options={options}/><div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"><p className="text-xs text-slate-400">Total Expenses</p><h3 className="mt-1 text-xl font-bold text-white">{formatCurrency(total)}</h3></div></div><div className="mt-6 space-y-3">{spendingCategories.map(c=><div key={c.name} className="flex items-center justify-between gap-3"><div className="flex items-center gap-3"><span className="h-3 w-3 shrink-0 rounded-full" style={{backgroundColor:c.color}}/><span className="text-sm text-slate-400">{c.name}</span></div><span className="text-sm font-medium text-white">{formatCurrency(c.amount)}</span></div>)}</div></div>;
}
