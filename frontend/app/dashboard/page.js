'use client';

import { useEffect, useState, useCallback } from 'react';
import AppShell from '@/components/AppShell';
import MeetingCard from '@/components/MeetingCard';
import SearchBar from '@/components/SearchBar';
import EmptyState from '@/components/EmptyState';
import Button from '@/components/Button';
import { supabase } from '@/lib/supabaseClient';
import { apiFetch } from '@/lib/utils';

export default function DashboardPage() {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchResults, setSearchResults] = useState(null);
  const [searching, setSearching] = useState(false);

  const loadMeetings = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('meetings')
      .select('id, title, status, summary, duration_seconds, created_at, action_items(count)')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setMeetings(
        data.map((m) => ({
          ...m,
          action_item_count: m.action_items?.[0]?.count ?? 0,
        }))
      );
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadMeetings();

    const channel = supabase
      .channel('meetings-status')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'meetings' },
        (payload) => {
          setMeetings((prev) =>
            prev.map((m) => (m.id === payload.new.id ? { ...m, ...payload.new } : m))
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadMeetings]);

  async function handleSearch(query) {
    if (!query.trim()) {
      setSearchResults(null);
      return;
    }
    setSearching(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const results = await apiFetch(
        '/meetings/search',
        { method: 'POST', body: JSON.stringify({ query }) },
        session?.access_token
      );
      setSearchResults(results.matches || []);
    } catch (err) {
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  }

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl text-ink">Your meetings</h1>
          <p className="text-sm text-ink-muted mt-1">
            {meetings.length} meeting{meetings.length === 1 ? '' : 's'} recorded
          </p>
        </div>
        <Button href="/meetings/new" variant="accent">
          + New Meeting
        </Button>
      </div>

      <div className="mb-8 max-w-xl">
        <SearchBar onSearch={handleSearch} />
        {searching && <p className="mt-2 text-xs text-ink-muted font-mono">Searching your meetings…</p>}
      </div>

      {searchResults && (
        <div className="mb-10">
          <h2 className="eyebrow text-ink-muted mb-4">
            {searchResults.length} result{searchResults.length === 1 ? '' : 's'}
          </h2>
          <div className="space-y-3">
            {searchResults.map((r) => (
              <a
                key={r.id}
                href={`/meetings/${r.meeting_id}`}
                className="block rounded-lg border border-paper-line bg-paper-raised p-5 hover:border-signal-100 hover:shadow-card transition-all"
              >
                <p className="text-sm font-medium text-ink">{r.meeting_title}</p>
                <p className="mt-1 text-sm text-ink-muted line-clamp-2">{r.chunk_text}</p>
              </a>
            ))}
          </div>
        </div>
      )}

      {!loading && meetings.length === 0 && <EmptyState />}

      {!loading && meetings.length > 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {meetings.map((meeting) => (
            <MeetingCard key={meeting.id} meeting={meeting} />
          ))}
        </div>
      )}

      {loading && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-40 rounded-lg border border-paper-line bg-paper-raised animate-pulse" />
          ))}
        </div>
      )}
    </AppShell>
  );
}
