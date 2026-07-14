import Button from './Button';
import Reveal from './Reveal';

export default function CTASection() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-24">
      <Reveal>
        <div className="relative overflow-hidden rounded-xl bg-ink px-8 py-16 sm:px-16 sm:py-20 text-center">
          <div
            className="pointer-events-none absolute -bottom-24 left-1/2 -translate-x-1/2 h-64 w-[520px] rounded-full opacity-20 blur-3xl"
            style={{ background: 'radial-gradient(circle, #1E9970 0%, transparent 70%)' }}
            aria-hidden="true"
          />
          <h2 className="font-display text-3xl sm:text-4xl text-paper tracking-tight relative">
            Stop taking notes. Start reading them back.
          </h2>
          <p className="mt-4 text-paper/60 max-w-md mx-auto relative">
            Your next call is already on the calendar. Have RecapAI waiting for it.
          </p>
          <div className="mt-8 relative">
            <Button href="/signup" size="lg" variant="accent">
              Try RecapAI Free
            </Button>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
