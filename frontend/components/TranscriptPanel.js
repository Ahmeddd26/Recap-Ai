'use client';

import { useState } from 'react';

export default function TranscriptPanel({ transcript }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-lg border border-paper-line bg-paper-raised">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex items-center justify-between px-6 py-4"
      >
        <span className="font-display text-lg text-ink">Full transcript</span>
        <span
          className={`h-7 w-7 rounded-full border border-paper-line flex items-center justify-center text-ink-muted transition-transform duration-300 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </button>

      <div className={`grid transition-all duration-300 ease-out ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden">
          <div className="border-t border-paper-line px-6 py-5 max-h-[420px] overflow-y-auto">
            <p className="text-sm text-ink-muted whitespace-pre-wrap leading-relaxed font-mono">
              {transcript || 'No transcript available.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
