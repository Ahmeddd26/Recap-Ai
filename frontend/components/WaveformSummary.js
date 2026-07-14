const BAR_HEIGHTS = [18, 34, 22, 40, 16, 46, 24, 38, 20, 30, 44, 18, 26, 36, 20];

const SUMMARY_LINES = [
  { label: 'Decision', text: 'Ship the new pricing page by Friday', done: true },
  { label: 'Action', text: 'Maya to draft the FAQ copy', done: true },
  { label: 'Action', text: 'Sync with design on final mockups', done: false },
];

export default function WaveformSummary() {
  return (
    <div className="relative w-full rounded-xl border border-paper-line bg-paper-raised shadow-pop p-6 sm:p-8">
      <div className="flex items-center justify-between mb-6">
        <span className="eyebrow text-ink-muted">Team standup — Jul 14</span>
        <span className="eyebrow text-signal-600">Completed</span>
      </div>

      <div className="flex items-end gap-[3px] h-14 mb-7" aria-hidden="true">
        {BAR_HEIGHTS.map((h, i) => (
          <span
            key={i}
            className="w-[5px] rounded-full bg-ink/15 animate-wave"
            style={{
              height: `${h}px`,
              animationDelay: `${i * 70}ms`,
              transformOrigin: 'bottom',
            }}
          />
        ))}
        <span className="ml-3 text-ink-muted text-sm font-mono">32:14</span>
      </div>

      <div className="h-px bg-paper-line mb-6" />

      <ul className="space-y-3">
        {SUMMARY_LINES.map((line, i) => (
          <li
            key={line.text}
            className="flex items-start gap-3 animate-settle"
            style={{ animationDelay: `${900 + i * 220}ms` }}
          >
            <span
              className={`mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full border ${
                line.done
                  ? 'bg-signal-500 border-signal-500'
                  : 'border-ink/25 bg-transparent'
              }`}
            >
              {line.done && (
                <svg width="11" height="9" viewBox="0 0 11 9" fill="none" aria-hidden="true">
                  <path d="M1 4.5L4 7.5L10 1.5" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </span>
            <span className="text-sm leading-snug">
              <span className="text-ink-muted font-mono text-[11px] uppercase tracking-wide mr-1.5">
                {line.label}
              </span>
              <span className="text-ink">{line.text}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
