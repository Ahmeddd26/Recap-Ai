import Link from 'next/link';
import Button from './Button';

const LINKS = [
  { href: '/features', label: 'Features' },
  { href: '/pricing', label: 'Pricing' },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 bg-paper/85 backdrop-blur-sm border-b border-paper-line">
      <div className="mx-auto max-w-6xl px-6 h-16 flex items-center justify-between">
        <Link href="/" className="font-display text-xl tracking-tight text-ink">
          Recap<span className="text-signal-500">AI</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-ink-muted hover:text-ink transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="hidden sm:inline text-sm text-ink-muted hover:text-ink transition-colors"
          >
            Log in
          </Link>
          <Button href="/signup" size="md" variant="accent">
            Start Free
          </Button>
        </div>
      </div>
    </header>
  );
}
