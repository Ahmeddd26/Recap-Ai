import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CTASection from '@/components/CTASection';
import FeatureDeepDive from '@/components/FeatureDeepDive';
import Reveal from '@/components/Reveal';
import {
  SummaryMockup,
  ActionItemMockup,
  SearchMockup,
  IntegrationsMockup,
} from '@/components/FeatureVisuals';

export const metadata = {
  title: 'Features — RecapAI',
  description: 'A deep look at summaries, action items, semantic search, and integrations in RecapAI.',
};

export default function FeaturesPage() {
  return (
    <>
      <Navbar />
      <main>
        <section className="mx-auto max-w-6xl px-6 pt-16 sm:pt-20 pb-6 text-center">
          <Reveal>
            <p className="eyebrow text-signal-600 mb-3">Product</p>
            <h1 className="font-display text-4xl sm:text-5xl tracking-tight text-ink max-w-2xl mx-auto">
              Everything that happens after the call ends.
            </h1>
            <p className="mt-5 text-lg text-ink-muted max-w-lg mx-auto">
              RecapAI doesn&rsquo;t just transcribe. It reads the meeting the way a sharp teammate would.
            </p>
          </Reveal>
        </section>

        <FeatureDeepDive
          eyebrow="Meeting summaries"
          title="A summary you'd actually forward to your boss."
          copy="RecapAI reads the full transcript and writes a summary in plain language — what was discussed, what was decided, and why. No filler, no bullet-point transcript dump."
          ctaLabel="See pricing"
          ctaHref="/pricing"
          visual={<SummaryMockup />}
        />

        <FeatureDeepDive
          eyebrow="Action item tracking"
          title="Every task, assigned before you've closed the call."
          copy="RecapAI pulls out who owns what and when it's due, straight from how people actually talk in meetings. Check items off right from the meeting page."
          ctaLabel="See pricing"
          ctaHref="/pricing"
          reverse
          visual={<ActionItemMockup />}
        />

        <FeatureDeepDive
          eyebrow="Semantic search"
          title="Ask your meetings a question. Get an answer."
          copy="Every transcript is chunked and embedded, so you can search in plain English across every past call — not just the one you remember happened sometime in June."
          ctaLabel="See pricing"
          ctaHref="/pricing"
          visual={<SearchMockup />}
        />

        <FeatureDeepDive
          eyebrow="Integrations"
          title="Meets your team where it already works."
          copy="Send summaries straight to Slack and push action items into Notion or Trello, so nothing needs to be copy-pasted into the tools your team actually lives in."
          ctaLabel="See pricing"
          ctaHref="/pricing"
          reverse
          visual={<IntegrationsMockup />}
        />

        <CTASection />
      </main>
      <Footer />
    </>
  );
}
