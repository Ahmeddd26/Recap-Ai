import Reveal from './Reveal';

const STEPS = [
  {
    n: '01',
    title: 'Upload',
    copy: 'Drop in a recording or paste a raw transcript. Audio, video, or text — RecapAI reads it all.',
    icon: (
      <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
        <path d="M13 17V5M13 5L8 10M13 5l5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M5 17v3a2 2 0 002 2h12a2 2 0 002-2v-3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    n: '02',
    title: 'AI processes',
    copy: 'RecapAI transcribes, then reads for decisions, owners, and dates — the way a sharp note-taker would.',
    icon: (
      <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
        <circle cx="13" cy="13" r="8" stroke="currentColor" strokeWidth="1.6" />
        <path d="M13 9v4l3 2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    n: '03',
    title: 'Get summary + tasks',
    copy: 'A clean summary and assigned action items land in your dashboard — searchable forever.',
    icon: (
      <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
        <path d="M6 8h14M6 13h14M6 18h9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M20 17.5l1.5 1.5L25 15.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

export default function HowItWorks() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-24">
      <Reveal>
        <p className="eyebrow text-signal-600 mb-3">How it works</p>
        <h2 className="font-display text-3xl sm:text-4xl tracking-tight text-ink max-w-xl">
          From messy call to clear record in three steps.
        </h2>
      </Reveal>

      <div className="mt-14 grid md:grid-cols-3 gap-8 relative">
        <div className="hidden md:block absolute top-[38px] left-[16.6%] right-[16.6%] h-px bg-paper-line" aria-hidden="true" />
        {STEPS.map((step, i) => (
          <Reveal key={step.n} delay={i * 120}>
            <div className="relative">
              <div className="flex items-center gap-4 mb-5">
                <div className="relative z-10 flex h-[76px] w-[76px] items-center justify-center rounded-full bg-paper-raised border border-paper-line text-signal-600 shadow-card">
                  {step.icon}
                </div>
              </div>
              <p className="eyebrow text-ink-muted mb-2">{step.n}</p>
              <h3 className="font-display text-xl text-ink mb-2">{step.title}</h3>
              <p className="text-sm text-ink-muted leading-relaxed max-w-xs">{step.copy}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
