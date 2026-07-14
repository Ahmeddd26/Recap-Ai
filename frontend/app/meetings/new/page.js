'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AppShell from '@/components/AppShell';
import Button from '@/components/Button';
import UploadWidget from '@/components/UploadWidget';
import ProcessingAnimation from '@/components/ProcessingAnimation';
import { supabase } from '@/lib/supabaseClient';
import { API_BASE_URL } from '@/lib/utils';

export default function NewMeetingPage() {
  const router = useRouter();
  const [tab, setTab] = useState('upload');
  const [title, setTitle] = useState('');
  const [transcript, setTranscript] = useState('');
  const [file, setFile] = useState(null);
  const [teams, setTeams] = useState([]);
  const [teamId, setTeamId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadTeams() {
      const { data, error: teamsError } = await supabase.from('teams').select('id, name');
      if (!teamsError && data) {
        setTeams(data);
        if (data[0]) setTeamId(data[0].id);
      }
    }
    loadTeams();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Give your meeting a title.');
      return;
    }
    if (tab === 'paste' && !transcript.trim()) {
      setError('Paste a transcript before continuing.');
      return;
    }
    if (tab === 'upload' && !file) {
      setError('Add a recording before continuing.');
      return;
    }

    setSubmitting(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const token = session?.access_token;

      let response;
      if (tab === 'upload') {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('title', title);
        formData.append('team_id', teamId);
        response = await fetch(`${API_BASE_URL}/meetings/upload-audio`, {
          method: 'POST',
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: formData,
        });
      } else {
        response = await fetch(`${API_BASE_URL}/meetings/from-transcript`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ title, raw_transcript: transcript, team_id: teamId }),
        });
      }

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.detail || 'Could not process this meeting. Try again.');
      }

      const data = await response.json();
      router.push(`/meetings/${data.id}`);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  if (submitting) {
    return (
      <AppShell>
        <ProcessingAnimation />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl text-ink">New meeting</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Upload a recording or paste a transcript — RecapAI handles the rest.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div>
            <label htmlFor="title" className="block text-xs font-medium text-ink-muted mb-1.5">
              Meeting title
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Client sync — Q3 renewal"
              className="w-full rounded-md border border-paper-line bg-paper-raised px-4 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-signal-500 outline-none transition-colors"
            />
          </div>

          {teams.length > 0 && (
            <div>
              <label htmlFor="team" className="block text-xs font-medium text-ink-muted mb-1.5">
                Team
              </label>
              <select
                id="team"
                value={teamId}
                onChange={(e) => setTeamId(e.target.value)}
                className="w-full rounded-md border border-paper-line bg-paper-raised px-4 py-2.5 text-sm text-ink focus:border-signal-500 outline-none transition-colors"
              >
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex gap-1 rounded-full bg-paper-raised border border-paper-line p-1 w-fit">
            {[
              { id: 'upload', label: 'Upload Audio/Video' },
              { id: 'paste', label: 'Paste Transcript' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  tab === t.id ? 'bg-ink text-paper' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'upload' ? (
            <UploadWidget file={file} onFileSelected={setFile} />
          ) : (
            <textarea
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              rows={10}
              placeholder="Paste your raw meeting transcript here…"
              className="w-full rounded-md border border-paper-line bg-paper-raised px-4 py-3 text-sm text-ink placeholder:text-ink-muted/60 focus:border-signal-500 outline-none transition-colors resize-y"
            />
          )}

          {error && (
            <p role="alert" className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-md px-3 py-2">
              {error}
            </p>
          )}

          <Button type="submit" variant="accent" size="lg">
            Process meeting
          </Button>
        </form>
      </div>
    </AppShell>
  );
}
