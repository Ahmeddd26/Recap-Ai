'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { API_BASE_URL } from '@/lib/utils';

function initials(name) {
  if (!name) return '—';
  return name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export default function ActionItemRow({ item }) {
  const [completed, setCompleted] = useState(item.is_completed);
  const [saving, setSaving] = useState(false);

  async function toggle() {
    const next = !completed;
    setCompleted(next);
    setSaving(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      await fetch(`${API_BASE_URL}/action-items/${item.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
        body: JSON.stringify({ is_completed: next }),
      });
    } catch {
      setCompleted(!next);
    } finally {
      setSaving(false);
    }
  }

  return (
    <li className="flex items-center gap-3 rounded-md border border-paper-line bg-paper-raised px-4 py-3.5">
      <button
        type="button"
        onClick={toggle}
        disabled={saving}
        aria-pressed={completed}
        aria-label={completed ? 'Mark as not done' : 'Mark as done'}
        className={`h-5 w-5 flex-none rounded-[5px] border flex items-center justify-center transition-colors ${
          completed ? 'bg-signal-500 border-signal-500' : 'border-ink/25 hover:border-signal-500'
        }`}
      >
        {completed && (
          <svg width="11" height="9" viewBox="0 0 11 9" fill="none">
            <path d="M1 4.5L4 7.5L10 1.5" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </button>

      <span className={`flex-1 text-sm ${completed ? 'text-ink-muted line-through' : 'text-ink'}`}>
        {item.description}
      </span>

      {item.assignee && (
        <span
          title={item.assignee}
          className="h-7 w-7 flex-none rounded-full bg-signal-50 text-signal-700 text-[11px] font-mono flex items-center justify-center"
        >
          {initials(item.assignee)}
        </span>
      )}

      {item.due_date && (
        <span className="flex-none text-xs font-mono text-ink-muted border border-paper-line rounded-full px-2.5 py-1">
          {new Date(item.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        </span>
      )}
    </li>
  );
}
