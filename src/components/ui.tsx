/**
 * Small shared pieces. One accent, three text roles, hairline borders.
 */

export function ProgressRule({ done }: { done: boolean[] }) {
  return (
    <div className="flex gap-1" aria-label="Day progress">
      {done.map((d, i) => (
        <span
          key={i}
          className={`h-[2px] flex-1 rounded-full ${d ? "bg-accent" : "bg-line"}`}
        />
      ))}
    </div>
  );
}

export function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-line bg-raised px-2 py-0.5 text-xs text-ink2">
      {children}
    </span>
  );
}

export function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs font-medium text-ink3" style={{ letterSpacing: "0.04em" }}>
      {children}
    </p>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-xl border border-line bg-card ${className}`}>{children}</div>
  );
}
