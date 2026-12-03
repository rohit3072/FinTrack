
import {
  Menu,
  Bell,
  Search,
  ChevronDown,
  CircleUserRound,
} from "lucide-react";

export default function Header({ onMenuClick }) {
  return (
    <header className="sticky top-0 z-30 flex h-20 items-center
                       justify-between border-b border-slate-800
                       bg-slate-950/90 px-4 backdrop-blur-xl sm:px-8">

      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          aria-label="Open sidebar"
          className="rounded-lg p-2 text-slate-400
                     hover:bg-slate-800 lg:hidden"
        >
          <Menu size={24} />
        </button>

        <div className="hidden items-center gap-3 rounded-xl
                        border border-slate-800 bg-slate-900
                        px-4 py-3 md:flex">
          <Search size={18} className="text-slate-500" />

          <input
            type="text"
            placeholder="Search anything..."
            aria-label="Search"
            className="w-48 bg-transparent text-sm text-white
                       outline-none placeholder:text-slate-500"
          />
        </div>
      </div>

      <div className="flex items-center gap-5">
        <button
          aria-label="Notifications"
          className="relative rounded-xl border border-slate-800
                     bg-slate-900 p-3 text-slate-400
                     hover:text-white"
        >
          <Bell size={20} />
        </button>

        <div className="h-9 w-px bg-slate-800" />

        <div className="flex items-center gap-3">
          <div className="rounded-full bg-emerald-500/10 p-2">
            <CircleUserRound
              size={28}
              className="text-emerald-400"
            />
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-white">
              My Account
            </p>
            <p className="text-xs text-slate-500">
              Personal workspace
            </p>
          </div>

          <ChevronDown size={16} className="text-slate-500" />
        </div>
      </div>
    </header>
  );
}
