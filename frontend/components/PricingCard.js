import Button from './Button';

export default function PricingCard({ tier }) {
  return (
    <div
      className={`relative flex h-full flex-col rounded-lg p-8 ${
        tier.highlight
          ? 'bg-ink text-paper shadow-pop border border-ink'
          : 'bg-paper-raised text-ink border border-paper-line shadow-card'
      }`}
    >
      {tier.highlight && (
        <span className="absolute -top-3 left-8 eyebrow bg-signal-500 text-white px-3 py-1 rounded-full">
          Most popular
        </span>
      )}

      <h3 className="font-display text-xl">{tier.name}</h3>
      <p className={`mt-1 text-sm ${tier.highlight ? 'text-paper/60' : 'text-ink-muted'}`}>
        {tier.tagline}
      </p>

      <div className="mt-6 flex items-baseline gap-1">
        <span className="font-display text-4xl">{tier.price}</span>
        {tier.period && (
          <span className={`text-sm ${tier.highlight ? 'text-paper/60' : 'text-ink-muted'}`}>
            {tier.period}
          </span>
        )}
      </div>

      <ul className="mt-7 space-y-3 flex-1">
        {tier.features.map((f) => (
          <li key={f} className="flex items-start gap-2.5 text-sm">
            <svg
              width="15"
              height="15"
              viewBox="0 0 15 15"
              fill="none"
              className={`mt-0.5 flex-none ${tier.highlight ? 'text-signal-400' : 'text-signal-500'}`}
            >
              <path d="M1.5 7.5L5.5 11.5L13.5 2.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className={tier.highlight ? 'text-paper/90' : 'text-ink'}>{f}</span>
          </li>
        ))}
      </ul>

      <Button
        href="/signup"
        variant={tier.highlight ? 'accent' : 'subtle'}
        className="mt-8 w-full"
      >
        {tier.cta}
      </Button>
    </div>
  );
}
