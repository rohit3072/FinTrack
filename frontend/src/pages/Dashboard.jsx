import { useOutletContext } from 'react-router-dom';
import { Wallet, TrendingUp, TrendingDown, PiggyBank, Plus, CalendarDays } from "lucide-react";
import StatCard from "../components/dashboard/StatCard";
import IncomeExpenseChart from "../components/dashboard/IncomeExpenseChart";
import SpendingChart from "../components/dashboard/SpendingChart";
import RecentTransactions from "../components/dashboard/RecentTransactions";
import SavingsGoals from "../components/dashboard/SavingsGoals";
import { financialSummary } from "../data/mockData";
export default function Dashboard(){
 const { profile } = useOutletContext();
 const currentMonth=new Date().toLocaleDateString("en-IN",{month:"long",year:"numeric"});
 return <div className="space-y-8">
 <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between"><div><h1 className="text-3xl font-bold tracking-tight text-white">{profile ? `Welcome, ${profile.first_name || profile.username}!` : "Financial Overview"}</h1><p className="mt-2 text-slate-400">Here's what's happening with your finances.</p></div><div className="flex flex-wrap items-center gap-3"><div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-slate-300"><CalendarDays size={18}/>{currentMonth}</div><button disabled title="Available when transaction management is implemented" className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"><Plus size={19}/>Add Transaction</button></div></div>
 <p className="text-xs text-slate-500">Preview mode · Sample financial data</p>
 <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
 <StatCard title="Total Balance" amount={financialSummary.balance} change={financialSummary.balanceChange} icon={Wallet} color="emerald"/>
 <StatCard title="Monthly Income" amount={financialSummary.income} change={financialSummary.incomeChange} icon={TrendingUp} color="blue"/>
 <StatCard title="Monthly Expenses" amount={financialSummary.expenses} change={financialSummary.expensesChange} icon={TrendingDown} color="rose" inverse/>
 <StatCard title="Total Savings" amount={financialSummary.savings} change={financialSummary.savingsChange} icon={PiggyBank} color="purple"/>
 </div>
 <div className="grid grid-cols-1 gap-5 xl:grid-cols-3"><div className="min-w-0 xl:col-span-2 [&>div]:h-full"><IncomeExpenseChart/></div><div className="min-w-0"><SpendingChart/></div></div>
 <div className="grid grid-cols-1 gap-5 xl:grid-cols-3"><div className="min-w-0 xl:col-span-2"><RecentTransactions/></div><div className="min-w-0"><SavingsGoals/></div></div>
 <footer className="border-t border-slate-800 py-5 text-center text-xs text-slate-500">© {new Date().getFullYear()} FinTrack. Manage your money smarter.</footer>
 </div>;
}
