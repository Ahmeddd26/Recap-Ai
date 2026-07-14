'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

const NAV = [
  { href: '/dashboard', label: 'Meetings' },
  { href: '/settings/team', label: 'Team' },
];

export default function AppShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [checked, setChecked] = useState(false);
  const [initials, setInitials] = useState('—');

  useEffect(() => {
    let isMounted = true;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!isMounted) return;
      if (!session) {
        router.replace('/login');
        return;
      }
      const email = session.user?.email || '';
      setInitials(email.slice(0, 2).toUpperCase() || '—');
      setChecked(true);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) router.replace('/login');
    });

    return () => {
      isMounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, [router]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push('/login');
  }

  if (!checked) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center">
        <p className="text-sm text-ink-muted font-mono">Loading…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper">
      <header className="sticky top-0 z-40 bg-paper/90 backdrop-blur-sm border-b border-paper-line">
        <div className="mx-auto max-w-6xl px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-10">
            <Link href="/dashboard" className="font-display text-xl tracking-tight text-ink">
              Recap<span className="text-signal-500">AI</span>
            </Link>
            <nav className="hidden sm:flex items-center gap-6">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-sm transition-colors ${
                    pathname.startsWith(item.href)
                      ? 'text-ink font-medium'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleLogout}
              className="text-sm text-ink-muted hover:text-ink transition-colors"
            >
              Log out
            </button>
            <div className="h-8 w-8 rounded-full bg-signal-50 text-signal-700 flex items-center justify-center text-xs font-mono">
              {initials}
            </div>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-10">{children}</main>
    </div>
  );
}
