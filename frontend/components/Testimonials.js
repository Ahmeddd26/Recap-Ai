import Reveal from './Reveal';

const LOGOS = ['Fieldnote', 'Northbeam', 'Loopwork', 'Verano', 'Hatch & Co', 'Riverline'];

const QUOTES = [
  {
    quote:
      'We stopped arguing about what was decided on client calls. RecapAI just tells us, and it\u2019s always right.',
    name: 'Priya Nandan',
    role: 'Founder, Loopwork',
  },
  {
    quote:
      'My team gets action items assigned before I\u2019ve even closed the Zoom window. It paid for itself in the first week.',
    name: 'Tomas Reyes',
    role: 'Head of Ops, Fieldnote',
  },
  {
    quote:
      'Searching six months of client calls in one bar is the single feature I\u2019d fight hardest to keep.',
    name: 'Anders Kell',
    role: 'Principal, Northbeam',
  },
];

export default function Testimonials() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-24">
      <Reveal>
        <p className="eyebrow text-signal-600 mb-3">Trusted by busy teams</p>
        <h2 className="font-display text-3xl sm:text-4xl tracking-tight text-ink max-w-xl">
          Built for people who live in back-to-back calls.
        </h2>
      </Reveal>

      <Reveal delay={100}>
        <div className="mt-12 flex flex-wrap items-center gap-x-10 gap-y-4 pb-10 border-b border-paper-line">
          {LOGOS.map((logo) => (
            <span key={logo} className="font-display text-lg text-ink/30 select-none">
              {logo}
            </span>
          ))}
        </div>
      </Reveal>

      <div className="mt-12 grid md:grid-cols-3 gap-6">
        {QUOTES.map((t, i) => (
          <Reveal key={t.name} delay={i * 110}>
            <figure className="h-full rounded-lg border border-paper-line bg-paper-raised p-7 shadow-card">
              <blockquote className="font-display text-[1.05rem] leading-snug text-ink">
                “{t.quote}”
              </blockquote>
              <figcaption className="mt-6 text-sm">
                <span className="text-ink font-medium">{t.name}</span>
                <span className="text-ink-muted"> · {t.role}</span>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
