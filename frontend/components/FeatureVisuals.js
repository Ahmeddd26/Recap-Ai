export function SummaryMockup() {
  return (
    <div className="rounded-xl border border-paper-line bg-paper-raised shadow-pop p-7">
      <p className="eyebrow text-ink-muted mb-4">Summary</p>
      <div className="space-y-2.5">
        <div className="h-2.5 w-11/12 rounded-full bg-ink/10" />
        <div className="h-2.5 w-full rounded-full bg-ink/10" />
        <div className="h-2.5 w-4/5 rounded-full bg-ink/10" />
      </div>
      <p className="eyebrow text-ink-muted mt-6 mb-4">Key points</p>
      {['Renewal terms agreed at 12 months', 'Onboarding starts the week of Aug 4', 'Legal to review the redlined MSA'].map((t) => (
        <div key={t} className="flex items-start gap-2.5 mb-2.5">
          <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-signal-500 flex-none" />
          <span className="text-sm text-ink">{t}</span>
        </div>
      ))}
    </div>
  );
}

export function ActionItemMockup() {
  const rows = [
    { text: 'Send updated proposal', who: 'DS', due: 'Jul 16', done: true },
    { text: 'Confirm budget with finance', who: 'AK', due: 'Jul 18', done: false },
    { text: 'Schedule kickoff call', who: 'MR', due: 'Jul 21', done: false },
  ];
  return (
    <div className="rounded-xl border border-paper-line bg-paper-raised shadow-pop p-7">
      <p className="eyebrow text-ink-muted mb-4">Action items</p>
      <div className="space-y-3">
        {rows.map((r) => (
          <div key={r.text} className="flex items-center gap-3 rounded-md border border-paper-line px-3.5 py-3">
            <span
              className={`h-4 w-4 rounded-[4px] border flex-none ${
                r.done ? 'bg-signal-500 border-signal-500' : 'border-ink/25'
              }`}
            />
            <span className={`flex-1 text-sm ${r.done ? 'text-ink-muted line-through' : 'text-ink'}`}>
              {r.text}
            </span>
            <span className="h-6 w-6 rounded-full bg-signal-50 text-signal-700 text-[10px] font-mono flex items-center justify-center flex-none">
              {r.who}
            </span>
            <span className="text-xs font-mono text-ink-muted flex-none w-12 text-right">{r.due}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SearchMockup() {
  return (
    <div className="rounded-xl border border-paper-line bg-paper-raised shadow-pop p-7">
      <div className="flex items-center gap-2.5 rounded-full border border-paper-line px-4 py-2.5 mb-6">
        <svg width="15" height="15" viewBox="0 0 15 15" fill="none" className="text-ink-muted flex-none">
          <circle cx="6.5" cy="6.5" r="5" stroke="currentColor" strokeWidth="1.4" />
          <path d="M10.3 10.3L14 14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
        <span className="text-sm text-ink">what did we decide about pricing last month?</span>
      </div>
      {[
        { title: 'Pricing sync — Jun 18', snippet: 'Team agreed to move Pro from $15 to $19/mo starting next billing cycle.' },
        { title: 'Founder 1:1 — Jun 24', snippet: 'Discussed grandfathering existing annual customers at the old rate.' },
      ].map((r) => (
        <div key={r.title} className="py-3 border-b border-paper-line last:border-0">
          <p className="text-sm font-medium text-ink">{r.title}</p>
          <p className="text-sm text-ink-muted mt-1">{r.snippet}</p>
        </div>
      ))}
    </div>
  );
}

export function IntegrationsMockup() {
  const items = [
    { name: 'Slack', desc: 'Post summaries to a channel', connected: true },
    { name: 'Notion', desc: 'Push action items to a database', connected: true },
    { name: 'Trello', desc: 'Create cards from action items', connected: false },
  ];
  return (
    <div className="rounded-xl border border-paper-line bg-paper-raised shadow-pop p-7 space-y-3">
      {items.map((it) => (
        <div key={it.name} className="flex items-center justify-between rounded-md border border-paper-line px-4 py-3.5">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-signal-50 flex items-center justify-center text-signal-700 font-display text-sm">
              {it.name[0]}
            </div>
            <div>
              <p className="text-sm font-medium text-ink">{it.name}</p>
              <p className="text-xs text-ink-muted">{it.desc}</p>
            </div>
          </div>
          <span
            className={`text-xs font-mono px-2.5 py-1 rounded-full flex-none ${
              it.connected ? 'bg-signal-50 text-signal-700' : 'bg-paper text-ink-muted border border-paper-line'
            }`}
          >
            {it.connected ? 'Connected' : 'Connect'}
          </span>
        </div>
      ))}
    </div>
  );
}
