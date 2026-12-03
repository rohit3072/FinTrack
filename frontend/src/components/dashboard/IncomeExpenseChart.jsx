import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { useOutletContext } from 'react-router-dom';
import { monthlyCashFlow } from '../../data/mockData';
import { formatCurrency } from '../../utils/formatCurrency';
ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);
export default function IncomeExpenseChart() {
 const { theme } = useOutletContext();
 const light = theme === 'light';
 const ink = light ? '#475569' : '#94a3b8';
 const data = { labels:monthlyCashFlow.labels, datasets:[{label:'Income',data:monthlyCashFlow.income,backgroundColor:'#10b981',hoverBackgroundColor:'#34d399',borderRadius:6,borderSkipped:false,maxBarThickness:32},{label:'Expenses',data:monthlyCashFlow.expenses,backgroundColor:'#f43f5e',hoverBackgroundColor:'#fb7185',borderRadius:6,borderSkipped:false,maxBarThickness:32}] };
 const options = {responsive:true,maintainAspectRatio:false,interaction:{mode:'index',intersect:false},plugins:{legend:{position:'top',align:'end',labels:{color:ink,usePointStyle:true,padding:20}},tooltip:{backgroundColor:'#1e293b',titleColor:'#ffffff',bodyColor:'#cbd5e1',padding:12,cornerRadius:10,callbacks:{label:c=>`${c.dataset.label}: ${formatCurrency(c.parsed.y)}`}}},scales:{x:{grid:{display:false},ticks:{color:ink},border:{display:false}},y:{beginAtZero:true,grid:{color:light?'#e2e8f0':'rgba(148,163,184,0.1)'},ticks:{color:ink,callback:v=>v>=1000?`₹${v/1000}k`:`₹${v}`},border:{display:false}}}};
 return <div className="h-full min-w-0 rounded-2xl border border-slate-800 bg-slate-900 p-6"><h2 className="text-xl font-semibold text-white">Income vs Expenses</h2><p className="mt-1 text-sm text-slate-400">Monthly cash flow overview</p><div className="mt-6 h-80"><Bar data={data} options={options}/></div></div>;
}
