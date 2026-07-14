import Button from './Button';

export default function EmptyState() {
  return (
    <div className="rounded-xl border border-dashed border-paper-line bg-paper-raised px-8 py-20 text-center">
      <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-signal-50">
        <svg width="26" height="26" viewBox="0 0 26 26" fill="none" className="text-signal-600">
          <path d="M13 17V5M13 5L8 10M13 5l5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M5 17v3a2 2 0 002 2h12a2 2 0 002-2v-3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <h3 className="font-display text-xl text-ink">No meetings yet</h3>
      <p className="mt-2 text-sm text-ink-muted max-w-xs mx-auto">
        Upload your first recording or paste a transcript to see your summary and action items here.
      </p>
      <Button href="/meetings/new" variant="accent" className="mt-6">
        Upload your first meeting
      </Button>
    </div>
  );
}
