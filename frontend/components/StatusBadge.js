const STYLES = {
  processing: 'bg-amber-50 text-amber-700 border-amber-200',
  completed: 'bg-signal-50 text-signal-700 border-signal-100',
  failed: 'bg-red-50 text-red-700 border-red-200',
};

const LABELS = {
  processing: 'Processing',
  completed: 'Completed',
  failed: 'Failed',
};

export default function StatusBadge({ status }) {
  const style = STYLES[status] || STYLES.processing;
  const label = LABELS[status] || status;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-mono ${style}`}
    >
      {status === 'processing' && (
        <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
      )}
      {label}
    </span>
  );
}
