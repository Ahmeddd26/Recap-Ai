'use client';

import { useEffect, useState } from 'react';

const STAGES = [
  'Listening to your meeting…',
  'Transcribing the conversation…',
  'Finding decisions and key points…',
  'Extracting action items…',
];

export default function ProcessingAnimation() {
  const [stageIndex, setStageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStageIndex((i) => (i + 1 < STAGES.length ? i + 1 : i));
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-paper-line bg-paper-raised px-8 py-20 text-center">
      <div className="flex items-end gap-[3px] h-12 mb-8" aria-hidden="true">
        {[18, 32, 22, 38, 16, 30, 24].map((h, i) => (
          <span
            key={i}
            className="w-[5px] rounded-full bg-signal-500 animate-wave"
            style={{ height: `${h}px`, animationDelay: `${i * 90}ms`, transformOrigin: 'bottom' }}
          />
        ))}
      </div>
      <p className="font-display text-xl text-ink transition-all duration-300">{STAGES[stageIndex]}</p>
      <p className="mt-2 text-sm text-ink-muted">This usually takes a minute or two.</p>
    </div>
  );
}
