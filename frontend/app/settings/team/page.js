'use client';

import { useEffect, useState } from 'react';
import AppShell from '@/components/AppShell';
import Button from '@/components/Button';
import TeamMembersList from '@/components/TeamMembersList';
import IntegrationCard from '@/components/IntegrationCard';
import { supabase } from '@/lib/supabaseClient';
import { API_BASE_URL } from '@/lib/utils';

export default function TeamSettingsPage() {
  const [team, setTeam] = useState(null);
  const [members, setMembers] = useState([]);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteStatus, setInviteStatus] = useState('idle');
  const [integrations, setIntegrations] = useState({ notion: false, slack: false });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data: teamData } = await supabase.from('teams').select('id, name').limit(1).single();
      setTeam(teamData);

      if (teamData) {
        const { data: memberData } = await supabase
          .from('team_members')
          .select('id, role, user_id, users:user_id(email)')
          .eq('team_id', teamData.id);

        setMembers(
          (memberData || []).map((m) => ({ id: m.id, role: m.role, email: m.users?.email || m.user_id }))
        );
      }
      setLoading(false);
    }
    load();
  }, []);

  async function handleInvite(e) {
    e.preventDefault();
    if (!inviteEmail.trim() || !team) return;

    setInviteStatus('loading');
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const res = await fetch(`${API_BASE_URL}/teams/${team.id}/invite`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
        body: JSON.stringify({ email: inviteEmail }),
      });
      if (!res.ok) throw new Error();
      setInviteStatus('sent');
      setInviteEmail('');
    } catch {
      setInviteStatus('error');
    }
  }

  function toggleIntegration(key) {
    setIntegrations((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  return (
    <AppShell>
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl text-ink">Team settings</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Manage who&rsquo;s on {team?.name || 'your team'} and where RecapAI sends updates.
        </p>

        <section className="mt-10">
          <h2 className="eyebrow text-ink-muted mb-4">Members</h2>
          {loading ? (
            <div className="h-24 rounded-lg border border-paper-line bg-paper-raised animate-pulse" />
          ) : (
            <TeamMembersList members={members} />
          )}

          <form onSubmit={handleInvite} className="mt-4 flex gap-3">
            <input
              type="email"
              required
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="teammate@company.com"
              className="flex-1 rounded-md border border-paper-line bg-paper-raised px-4 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-signal-500 outline-none transition-colors"
            />
            <Button type="submit" variant="accent" disabled={inviteStatus === 'loading'}>
              {inviteStatus === 'loading' ? 'Inviting…' : 'Invite'}
            </Button>
          </form>
          {inviteStatus === 'sent' && (
            <p className="mt-2 text-sm text-signal-600">Invite sent.</p>
          )}
          {inviteStatus === 'error' && (
            <p className="mt-2 text-sm text-red-600">Couldn&rsquo;t send that invite. Try again.</p>
          )}
        </section>

        <section className="mt-12">
          <h2 className="eyebrow text-ink-muted mb-4">Integrations</h2>
          <div className="space-y-3">
            <IntegrationCard
              name="Notion"
              description="Push action items to a database"
              connected={integrations.notion}
              onToggle={() => toggleIntegration('notion')}
            />
            <IntegrationCard
              name="Slack"
              description="Post meeting summaries to a channel"
              connected={integrations.slack}
              onToggle={() => toggleIntegration('slack')}
            />
          </div>
        </section>
      </div>
    </AppShell>
  );
}
