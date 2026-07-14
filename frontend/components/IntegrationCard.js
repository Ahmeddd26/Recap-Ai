export default function IntegrationCard({ name, description, connected, onToggle }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-paper-line bg-paper-raised p-5">
      <div className="flex items-center gap-4 min-w-0">
        <div className="h-11 w-11 flex-none rounded-lg bg-signal-50 flex items-center justify-center text-signal-700 font-display">
          {name[0]}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-ink">{name}</p>
          <p className="text-xs text-ink-muted">{description}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={onToggle}
        className={`flex-none rounded-full px-4 py-2 text-xs font-medium transition-colors ${
          connected
            ? 'border border-paper-line text-ink-muted hover:border-red-300 hover:text-red-600'
            : 'bg-signal-500 text-white hover:bg-signal-600'
        }`}
      >
        {connected ? 'Disconnect' : 'Connect'}
      </button>
    </div>
  );
}
