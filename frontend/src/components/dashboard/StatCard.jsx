
import {
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";

import { formatCurrency } from "../../utils/formatCurrency";

const colorStyles = {
  emerald: "bg-emerald-500/10 text-emerald-400",
  blue: "bg-blue-500/10 text-blue-400",
  rose: "bg-rose-500/10 text-rose-400",
  purple: "bg-purple-500/10 text-purple-400",
};

export default function StatCard({
  title,
  amount,
  change,
  icon: Icon,
  color = "emerald",
  inverse = false,
}) {
  const isPositive = inverse ? change <= 0 : change >= 0;

  const TrendIcon =
    change >= 0 ? ArrowUpRight : ArrowDownRight;

  return (
    <div className="group rounded-2xl border border-slate-800
                    bg-slate-900 p-6 transition-all duration-300
                    hover:-translate-y-1 hover:border-slate-600
                    hover:shadow-xl">

      <div className="mb-6 flex items-center justify-between">

        <div className={`rounded-xl p-3 ${colorStyles[color]}`}>
          <Icon size={25} />
        </div>

        <span className="rounded-lg bg-slate-800 px-2 py-1
                         text-xs text-slate-400">
          Monthly
        </span>

      </div>

      <p className="text-sm font-medium text-slate-400">
        {title}
      </p>

      <h2 className="mt-2 text-2xl font-bold tracking-tight
                     text-white xl:text-3xl">
        {formatCurrency(amount)}
      </h2>

      <div className="mt-4 flex flex-wrap items-center gap-2">

        <span
          className={`flex items-center gap-1 rounded-lg
                      px-2 py-1 text-xs font-semibold
                      ${
                        isPositive
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-rose-500/10 text-rose-400"
                      }`}
        >
          <TrendIcon size={14} />

          {change > 0 ? "+" : ""}
          {change}%
        </span>

        <span className="text-xs text-slate-500">
          vs. last month
        </span>

      </div>
    </div>
  );
}
