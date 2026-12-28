export interface StatItem {
  label: string;
  value: string;
  hint?: string;
}

export function StatStrip({ items }: { items: StatItem[] }) {
  return (
    <section className="stat-strip" aria-label="أرقام مختصرة">
      {items.map((item) => (
        <div key={item.label} className="stat">
          <span className="stat__label">{item.label}</span>
          <strong className="stat__value mono">{item.value}</strong>
          {item.hint && <span className="stat__hint">{item.hint}</span>}
        </div>
      ))}
    </section>
  );
}
