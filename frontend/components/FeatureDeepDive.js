import Link from 'next/link';
import Reveal from './Reveal';

export default function FeatureDeepDive({ eyebrow, title, copy, ctaLabel, ctaHref, reverse, visual }) {
  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <div
        className={`grid lg:grid-cols-2 gap-14 items-center ${
          reverse ? 'lg:[&>*:first-child]:order-2' : ''
        }`}
      >
        <Reveal>
          <p className="eyebrow text-signal-600 mb-3">{eyebrow}</p>
          <h2 className="font-display text-3xl sm:text-4xl tracking-tight text-ink max-w-md">
            {title}
          </h2>
          <p className="mt-5 text-ink-muted leading-relaxed max-w-md">{copy}</p>
          <Link
            href={ctaHref}
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-signal-600 hover:text-signal-700 transition-colors"
          >
            {ctaLabel}
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2 7h10M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </Reveal>

        <Reveal delay={120}>{visual}</Reveal>
      </div>
    </section>
  );
}
