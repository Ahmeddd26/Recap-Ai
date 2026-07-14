'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import AppShell from '@/components/AppShell';
import StatusBadge from '@/components/StatusBadge';
import ActionItemRow from '@/components/ActionItemRow';
import TranscriptPanel from '@/components/TranscriptPanel';
import IntegrationPushButtons from '@/components/IntegrationPushButtons';
import { supabase } from '@/lib/supabaseClient';
import { formatDate, formatDuration } from '@/lib/utils';

export default function MeetingDetailPage() {
  const { id } = useParams();
  const [meeting, setMeeting] = useState(null);
  const [actionItems, setActionItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function load() {
      const [{ data: meetingData }, { data: itemsData }] = await Promise.all([
        supabase.from('meetings').select('*, teams(name)').eq('id', id).single(),
        supabase.from('action_items').select('*').eq('meeting_id', id).order('created_at'),
      ]);
      if (isMounted) {
        setMeeting(meetingData);
        setActionItems(itemsData || []);
        setLoading(false);
      }
    }
    load();

    const channel = supabase
      .channel(`meeting-${id}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'meetings', filter: `id=eq.${id}` },
        (payload) => setMeeting((prev) => ({ ...prev, ...payload.new }))
      )
      .subscribe();

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
    };
  }, [id]);

  if (loading) {
    return (
      <AppShell>
        <div className="max-w-3xl space-y-4">
          <div className="h-8 w-2/3 rounded bg-paper-raised border border-paper-line animate-pulse" />
          <div className="h-40 rounded-lg bg-paper-raised border border-paper-line animate-pulse" />
        </div>
      </AppShell>
    );
  }

  if (!meeting) {
    return (
      <AppShell>
        <p className="text-ink-muted">This meeting couldn&rsquo;t be found.</p>
      </AppShell>
    );
  }

  const keyPoints = Array.isArray(meeting.key_points) ? meeting.key_points : [];

  return (
    <AppShell>
      <div className="max-w-3xl">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-2">
          <h1 className="font-display text-3xl text-ink">{meeting.title}</h1>
          <StatusBadge status={meeting.status} />
        </div>
        <p className="text-sm font-mono text-ink-muted mb-8">
          {formatDate(meeting.created_at)}
          {meeting.duration_seconds ? ` · ${formatDuration(meeting.duration_seconds)}` : ''}
          {meeting.teams?.name ? ` · ${meeting.teams.name}` : ''}
        </p>

        {meeting.status === 'processing' && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-5 py-4 mb-8 text-sm text-amber-800">
            Still processing this meeting — the summary and action items will appear here automatically.
          </div>
        )}

        {meeting.summary && (
          <section className="rounded-lg border border-paper-line bg-paper-raised p-7 mb-8">
            <h2 className="eyebrow text-signal-600 mb-3">Summary</h2>
            <p className="text-ink leading-relaxed">{meeting.summary}</p>
          </section>
        )}

        {keyPoints.length > 0 && (
          <section className="mb-8">
            <h2 className="eyebrow text-ink-muted mb-4">Key discussion points</h2>
            <ul className="space-y-2.5">
              {keyPoints.map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-sm text-ink">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-signal-500 flex-none" />
                  {point}
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mb-8">
          <h2 className="eyebrow text-ink-muted mb-4">
            Action items {actionItems.length > 0 ? `(${actionItems.length})` : ''}
          </h2>
          {actionItems.length > 0 ? (
            <ul className="space-y-2.5">
              {actionItems.map((item) => (
                <ActionItemRow key={item.id} item={item} />
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink-muted">No action items were found in this meeting.</p>
          )}
        </section>

        <section className="mb-8">
          <h2 className="eyebrow text-ink-muted mb-4">Send this meeting</h2>
          <IntegrationPushButtons meetingId={meeting.id} />
        </section>

        <TranscriptPanel transcript={meeting.raw_transcript} />
      </div>
    </AppShell>
  );
}
