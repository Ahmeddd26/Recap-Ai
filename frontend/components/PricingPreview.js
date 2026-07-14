import Reveal from './Reveal';
import PricingCard from './PricingCard';
import Button from './Button';
import { TIERS } from '@/lib/pricing';

export default function PricingPreview() {
  return (
    <section className="bg-paper-raised border-y border-paper-line">
      <div className="mx-auto max-w-6xl px-6 py-24">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <p className="eyebrow text-signal-600 mb-3">Pricing</p>
              <h2 className="font-display text-3xl sm:text-4xl tracking-tight text-ink max-w-xl">
                Simple pricing that scales with your calls.
              </h2>
            </div>
            <Button href="/pricing" variant="ghost">
              See full pricing
            </Button>
          </div>
        </Reveal>

        <div className="mt-12 grid md:grid-cols-3 gap-6">
          {TIERS.map((tier, i) => (
            <Reveal key={tier.id} delay={i * 100}>
              <PricingCard tier={tier} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
