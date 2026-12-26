// Two results a visitor can read without opening the work. Every figure is what the work itself shows with its sample data;
// tests/home-results.spec.js works them out again from the same rules.
export default function ResultStrip({ items, className = "" }) {
  return (
    <dl className={`home-results grid w-full grid-cols-2 gap-3 border-y border-gold/25 py-3 ${className}`}>
      {items.map(([label, value]) => (
        <div key={label}>
          <dt className="text-[.8125rem] leading-snug text-ondark">{label}</dt>
          <dd className="mt-1 text-lg font-semibold leading-snug text-[var(--folio-gold)] md:text-2xl">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
