import type { LucideIcon } from "lucide-react";

export function StatCard({
  label,
  value,
  sub,
  icon: Icon,
}: {
  label: string;
  value: string;
  sub?: string;
  icon?: LucideIcon;
}) {
  return (
    <div className="rounded-xl border border-line bg-card p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs text-ink3">{label}</span>
        {Icon ? <Icon size={16} strokeWidth={1.5} className="text-ink3" aria-hidden /> : null}
      </div>
      <p className="mt-2 text-2xl font-medium tabular-nums text-ink">{value}</p>
      {sub ? <p className="mt-1 text-xs text-ink2">{sub}</p> : null}
    </div>
  );
}
