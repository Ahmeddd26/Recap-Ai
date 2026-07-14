'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { API_BASE_URL } from '@/lib/utils';

export default function IntegrationPushButtons({ meetingId }) {
  const [status, setStatus] = useState({ notion: 'idle', slack: 'idle' });

  async function push(target) {
    setStatus((s) => ({ ...s, [target]: 'loading' }));
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const path = target === 'notion' ? '/integrations/notion/push' : '/integrations/slack/notify';
      const res = await fetch(`${API_BASE_URL}${path}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
        body: JSON.stringify({ meeting_id: meetingId }),
      });
      setStatus((s) => ({ ...s, [target]: res.ok ? 'done' : 'error' }));
    } catch {
      setStatus((s) => ({ ...s, [target]: 'error' }));
    }
  }

  const LABELS = {
    idle: { notion: 'Push to Notion', slack: 'Push to Slack' },
    loading: { notion: 'Pushing…', slack: 'Pushing…' },
    done: { notion: 'Sent to Notion', slack: 'Sent to Slack' },
    error: { notion: 'Try again', slack: 'Try again' },
  };

  return (
    <div className="flex flex-wrap gap-3">
      <button
        type="button"
        onClick={() => push('notion')}
        disabled={status.notion === 'loading'}
        className="inline-flex items-center gap-2 rounded-full border border-paper-line bg-paper-raised px-4 py-2 text-sm font-medium text-ink hover:border-signal-500 transition-colors disabled:opacity-60"
      >
        {LABELS[status.notion].notion}
      </button>
      <button
        type="button"
        onClick={() => push('slack')}
        disabled={status.slack === 'loading'}
        className="inline-flex items-center gap-2 rounded-full border border-paper-line bg-paper-raised px-4 py-2 text-sm font-medium text-ink hover:border-signal-500 transition-colors disabled:opacity-60"
      >
        {LABELS[status.slack].slack}
      </button>
    </div>
  );
}
