import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import PricingCard from '@/components/PricingCard';
import ComparisonTable from '@/components/ComparisonTable';
import FAQAccordion from '@/components/FAQAccordion';
import Reveal from '@/components/Reveal';
import { TIERS, COMPARISON_ROWS, FAQ } from '@/lib/pricing';

export const metadata = {
  title: 'Pricing — RecapAI',
  description: 'Simple pricing that scales with how many calls your team runs.',
};

export default function PricingPage() {
  return (
    <>
      <Navbar />
      <main>
        <section className="mx-auto max-w-6xl px-6 pt-16 sm:pt-20 pb-4 text-center">
          <Reveal>
            <p className="eyebrow text-signal-600 mb-3">Pricing</p>
            <h1 className="font-display text-4xl sm:text-5xl tracking-tight text-ink max-w-xl mx-auto">
              Pricing that scales with your calendar.
            </h1>
            <p className="mt-5 text-lg text-ink-muted max-w-md mx-auto">
              Start free. Upgrade the week you outgrow 3 meetings a month.
            </p>
          </Reveal>
        </section>

        <section className="mx-auto max-w-6xl px-6 py-14">
          <div className="grid md:grid-cols-3 gap-6">
            {TIERS.map((tier, i) => (
              <Reveal key={tier.id} delay={i * 100}>
                <PricingCard tier={tier} />
              </Reveal>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 py-16">
          <Reveal>
            <h2 className="font-display text-2xl sm:text-3xl tracking-tight text-ink mb-8">
              Compare plans in detail
            </h2>
          </Reveal>
          <Reveal delay={100}>
            <ComparisonTable rows={COMPARISON_ROWS} />
          </Reveal>
        </section>

        <section className="mx-auto max-w-3xl px-6 py-16">
          <Reveal>
            <h2 className="font-display text-2xl sm:text-3xl tracking-tight text-ink mb-2">
              Questions, answered
            </h2>
            <p className="text-ink-muted mb-8">Billing, cancellation, and how we handle your data.</p>
          </Reveal>
          <Reveal delay={100}>
            <FAQAccordion items={FAQ} />
          </Reveal>
        </section>
      </main>
      <Footer />
    </>
  );
}
