import Button from './Button';
import WaveformSummary from './WaveformSummary';
import Reveal from './Reveal';

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute -top-40 right-[-10%] h-[520px] w-[520px] rounded-full opacity-40 blur-3xl"
        style={{ background: 'radial-gradient(circle, #CDE7DA 0%, transparent 70%)' }}
        aria-hidden="true"
      />

      <div className="mx-auto max-w-6xl px-6 pt-16 sm:pt-24 pb-20 grid lg:grid-cols-2 gap-14 items-center relative">
        <Reveal>
          <p className="eyebrow text-signal-600 mb-5">For teams who run 5+ calls a week</p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] leading-[1.08] tracking-tight text-ink">
            Never lose a decision in a meeting again.
          </h1>
          <p className="mt-6 text-lg text-ink-muted max-w-md">
            RecapAI turns your recordings and transcripts into clean summaries, tracked action items, and a searchable memory for your whole team.
          </p>
          <div className="mt-9 flex items-center gap-4">
            <Button href="/signup" size="lg" variant="accent">
              Start Free
            </Button>
            <Button href="/features" size="lg" variant="ghost">
              See how it works
            </Button>
          </div>
          <p className="mt-5 text-xs text-ink-muted font-mono">No credit card. 3 meetings free every month.</p>
        </Reveal>

        <Reveal delay={150}>
          <div className="lg:[transform:perspective(1200px)_rotateY(-6deg)_rotateX(2deg)] transition-transform duration-500 hover:[transform:perspective(1200px)_rotateY(-2deg)_rotateX(0.5deg)]">
            <WaveformSummary />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
