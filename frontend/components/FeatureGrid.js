import Reveal from './Reveal';

const FEATURES = [
  {
    title: 'Smart summaries',
    copy: 'Every call distilled to what actually mattered — decisions, context, and next steps, not a transcript dump.',
  },
  {
    title: 'Auto action-item extraction',
    copy: 'Owners and due dates get pulled out automatically, so tasks stop dying in the chat five minutes after the call ends.',
  },
  {
    title: 'Semantic search, every meeting',
    copy: 'Ask "what did we decide about pricing last month?" in plain English and get the answer, not a keyword match.',
  },
  {
    title: 'Slack & Notion sync',
    copy: 'Push summaries to Slack and action items to Notion the moment a meeting finishes processing.',
  },
];

export default function FeatureGrid() {
  return (
    <section className="bg-paper-raised border-y border-paper-line">
      <div className="mx-auto max-w-6xl px-6 py-24">
        <Reveal>
          <p className="eyebrow text-signal-600 mb-3">What you get</p>
          <h2 className="font-display text-3xl sm:text-4xl tracking-tight text-ink max-w-xl">
            Everything you need, nothing you have to manage.
          </h2>
        </Reveal>

        <div className="mt-14 grid sm:grid-cols-2 gap-px bg-paper-line rounded-lg overflow-hidden border border-paper-line">
          {FEATURES.map((f, i) => (
            <Reveal key={f.title} delay={i * 90}>
              <div className="bg-paper-raised p-8 h-full hover:bg-paper transition-colors duration-300">
                <div className="h-9 w-9 rounded-full bg-signal-50 text-signal-600 flex items-center justify-center mb-5 font-display text-sm">
                  {i + 1}
                </div>
                <h3 className="font-display text-lg text-ink mb-2">{f.title}</h3>
                <p className="text-sm text-ink-muted leading-relaxed">{f.copy}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
