function Cell({ value }) {
  if (typeof value === 'boolean') {
    return value ? (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="mx-auto text-signal-500">
        <path d="M2 8.5L6 12.5L14 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ) : (
      <span className="mx-auto block h-px w-3 bg-ink/20" />
    );
  }
  return <span className="text-sm text-ink">{value}</span>;
}

export default function ComparisonTable({ rows }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-paper-line bg-paper-raised">
      <table className="w-full text-left border-collapse min-w-[560px]">
        <thead>
          <tr className="border-b border-paper-line">
            <th className="py-4 px-6 text-sm font-medium text-ink-muted">&nbsp;</th>
            <th className="py-4 px-6 eyebrow text-ink-muted text-center">Free</th>
            <th className="py-4 px-6 eyebrow text-signal-600 text-center">Pro</th>
            <th className="py-4 px-6 eyebrow text-ink-muted text-center">Team</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.label} className={i % 2 === 0 ? 'bg-paper/50' : ''}>
              <td className="py-4 px-6 text-sm text-ink">{row.label}</td>
              <td className="py-4 px-6 text-center">
                <Cell value={row.free} />
              </td>
              <td className="py-4 px-6 text-center">
                <Cell value={row.pro} />
              </td>
              <td className="py-4 px-6 text-center">
                <Cell value={row.team} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
