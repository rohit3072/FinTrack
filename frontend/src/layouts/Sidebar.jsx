
import {
  Wallet,
  Sparkles,
  LayoutDashboard,
  ArrowLeftRight,
  ChartPie,
  PiggyBank,
  Target,
  FileText,
  Settings,
  X,
} from "lucide-react";

import { NavLink } from "react-router-dom";

const menuItems = [
  { name: "Overview", icon: LayoutDashboard, path: "/" },
  { name: "Transactions", icon: ArrowLeftRight, path: "/transactions" },
  { name: "Analytics", icon: ChartPie, path: "/analytics" },
  { name: "Budgets", icon: Wallet, path: "/budgets" },
  { name: "Savings Goals", icon: Target, path: "/savings" },
  { name: "Smart Insights", icon: Sparkles, path: "/insights" },
  { name: "Reports", icon: FileText, path: "/reports" },
];

export default function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-64
        flex-col border-r border-slate-800 bg-slate-950
        transition-transform duration-300
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      >
        <div className="flex items-center gap-3 px-6 py-7">
          <div className="rounded-xl bg-emerald-500 p-3">
            <Wallet size={24} className="text-white" />
          </div>

          <div>
            <h1 className="text-xl font-bold text-white">
              Fin<span className="text-emerald-400">Track</span>
            </h1>
            <p className="text-xs text-slate-500">
              Finance Manager
            </p>
          </div>

          <button
            onClick={onClose}
            aria-label="Close sidebar"
            className="ml-auto text-slate-400 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mx-5 border-t border-slate-800" />

        <nav className="flex-1 overflow-y-auto px-4 py-6">
          <p className="mb-4 px-3 text-xs font-semibold
                        tracking-widest text-slate-500">
            WORKSPACE
          </p>

          <div className="space-y-2">
            {menuItems.map(({ name, icon: Icon, path }) => (
              <NavLink
                key={name}
                to={path}
                end={path === "/"}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4
                  py-3 text-sm font-medium transition-colors
                  ${
                    isActive
                      ? "bg-emerald-500/10 text-emerald-400"
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  }`
                }
              >
                <Icon size={20} />
                {name}
              </NavLink>
            ))}
          </div>

          <p className="mb-4 mt-10 px-3 text-xs font-semibold
                        tracking-widest text-slate-500">
            PREFERENCES
          </p>

          <NavLink
            to="/settings"
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-3
              text-sm font-medium
              ${
                isActive
                  ? "bg-emerald-500/10 text-emerald-400"
                  : "text-slate-400 hover:bg-slate-800"
              }`
            }
          >
            <Settings size={20} />
            Settings
          </NavLink>
        </nav>

        <div className="m-4 rounded-xl border border-emerald-500/20
                        bg-emerald-500/5 p-4">
          <PiggyBank size={24} className="mb-3 text-emerald-400" />
          <h3 className="text-sm font-semibold text-white">
            Build your future
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            Small savings today create bigger opportunities tomorrow.
          </p>
        </div>

        <div className="border-t border-slate-800 p-5">
          <p className="text-xs text-slate-500">
            FinTrack v3.0.0
          </p>
        </div>
      </aside>
    </>
  );
}
