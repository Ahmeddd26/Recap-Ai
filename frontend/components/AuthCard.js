'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Button from './Button';
import { supabase } from '@/lib/supabaseClient';

export default function AuthCard({ mode }) {
  const router = useRouter();
  const isSignup = mode === 'signup';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isSignup) {
        const { error: signupError } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: name } },
        });
        if (signupError) throw signupError;
      } else {
        const { error: loginError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (loginError) throw loginError;
      }
      router.push('/dashboard');
    } catch (err) {
      setError(err.message || 'Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setError('');
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/dashboard` },
    });
    if (oauthError) setError(oauthError.message);
  }

  return (
    <div className="w-full max-w-sm">
      <Link href="/" className="font-display text-xl tracking-tight text-ink block text-center mb-8">
        Recap<span className="text-signal-500">AI</span>
      </Link>

      <div className="rounded-xl border border-paper-line bg-paper-raised shadow-card p-8">
        <h1 className="font-display text-2xl text-ink text-center">
          {isSignup ? 'Create your account' : 'Welcome back'}
        </h1>
        <p className="mt-2 text-sm text-ink-muted text-center">
          {isSignup ? '3 meetings free every month, no card needed.' : 'Log in to pick up where you left off.'}
        </p>

        <button
          type="button"
          onClick={handleGoogle}
          className="mt-6 w-full flex items-center justify-center gap-3 rounded-full border border-paper-line px-5 py-2.5 text-sm font-medium text-ink hover:bg-paper transition-colors"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path fill="#4285F4" d="M15.68 8.18c0-.56-.05-1.1-.15-1.62H8v3.07h4.3a3.68 3.68 0 01-1.6 2.42v2h2.58c1.51-1.4 2.4-3.45 2.4-5.87z" />
            <path fill="#34A853" d="M8 16c2.16 0 3.97-.72 5.29-1.95l-2.58-2c-.72.48-1.63.77-2.71.77-2.08 0-3.84-1.4-4.47-3.29H.86v2.07A8 8 0 008 16z" />
            <path fill="#FBBC05" d="M3.53 9.53A4.8 4.8 0 013.27 8c0-.53.09-1.05.26-1.53V4.4H.86A8 8 0 000 8c0 1.29.31 2.51.86 3.6l2.67-2.07z" />
            <path fill="#EA4335" d="M8 3.18c1.17 0 2.23.4 3.06 1.19l2.29-2.29C11.96.9 10.16.18 8 .18a8 8 0 00-7.14 4.22l2.67 2.07C4.16 4.58 5.92 3.18 8 3.18z" />
          </svg>
          Continue with Google
        </button>

        <div className="my-6 flex items-center gap-3">
          <span className="h-px flex-1 bg-paper-line" />
          <span className="text-xs text-ink-muted font-mono">or</span>
          <span className="h-px flex-1 bg-paper-line" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignup && (
            <div>
              <label htmlFor="name" className="block text-xs font-medium text-ink-muted mb-1.5">
                Full name
              </label>
              <input
                id="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-md border border-paper-line bg-paper px-4 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-signal-500 outline-none transition-colors"
                placeholder="Jordan Lee"
              />
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-xs font-medium text-ink-muted mb-1.5">
              Work email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md border border-paper-line bg-paper px-4 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-signal-500 outline-none transition-colors"
              placeholder="you@company.com"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-xs font-medium text-ink-muted mb-1.5">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md border border-paper-line bg-paper px-4 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-signal-500 outline-none transition-colors"
              placeholder="At least 8 characters"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-md px-3 py-2">
              {error}
            </p>
          )}

          <Button type="submit" variant="accent" className="w-full mt-2" disabled={loading}>
            {loading ? 'Please wait…' : isSignup ? 'Create account' : 'Log in'}
          </Button>
        </form>
      </div>

      <p className="mt-6 text-center text-sm text-ink-muted">
        {isSignup ? (
          <>
            Already have an account?{' '}
            <Link href="/login" className="text-signal-600 font-medium hover:text-signal-700">
              Log in
            </Link>
          </>
        ) : (
          <>
            New to RecapAI?{' '}
            <Link href="/signup" className="text-signal-600 font-medium hover:text-signal-700">
              Start free
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
