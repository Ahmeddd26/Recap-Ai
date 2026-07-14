import Link from 'next/link';

const COLUMNS = [
  {
    heading: 'Product',
    links: [
      { href: '/features', label: 'Features' },
      { href: '/pricing', label: 'Pricing' },
      { href: '/signup', label: 'Start free' },
    ],
  },
  {
    heading: 'Company',
    links: [
      { href: '/', label: 'About' },
      { href: '/', label: 'Blog' },
      { href: '/', label: 'Careers' },
    ],
  },
  {
    heading: 'Legal',
    links: [
      { href: '/', label: 'Privacy' },
      { href: '/', label: 'Terms' },
      { href: '/', label: 'Data processing' },
    ],
  },
];

const SOCIALS = [
  { label: 'X', href: 'https://x.com' },
  { label: 'LinkedIn', href: 'https://linkedin.com' },
];

export default function Footer() {
  return (
    <footer className="border-t border-paper-line bg-paper">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-10">
          <div className="col-span-2">
            <span className="font-display text-xl text-ink">
              Recap<span className="text-signal-500">AI</span>
            </span>
            <p className="mt-3 text-sm text-ink-muted max-w-xs">
              The record of what your team decided — searchable, assigned, and never lost in a call again.
            </p>
            <div className="mt-5 flex gap-4">
              {SOCIALS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  className="text-xs eyebrow text-ink-muted hover:text-ink transition-colors"
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.heading}>
              <h4 className="eyebrow text-ink-muted mb-4">{col.heading}</h4>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-ink hover:text-signal-600 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 pt-6 border-t border-paper-line flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-ink-muted">
            © {new Date().getFullYear()} RecapAI, Inc. All rights reserved.
          </p>
          <p className="text-xs text-ink-muted font-mono">Built for teams who hate re-explaining decisions.</p>
        </div>
      </div>
    </footer>
  );
}
