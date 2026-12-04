import { Menu, Wallet } from 'lucide-react';
export default function Header({onMenuClick, notifications}) {
 return <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-3 border-b border-slate-800 bg-slate-950/95 px-4 py-3 backdrop-blur-xl sm:px-8"><div className="flex items-center gap-3"><button onClick={onMenuClick} aria-label="Open sidebar" className="rounded-xl p-2 lg:hidden"><Menu size={24}/></button><Wallet className="text-emerald-400" size={22}/><div><p className="font-semibold">Personal workspace</p><p className="hidden text-xs text-slate-400 sm:block">Your finances, in focus</p></div></div>{notifications}</header>;
}
