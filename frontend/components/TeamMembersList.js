function initials(email) {
  return (email || '?').slice(0, 2).toUpperCase();
}

const ROLE_STYLES = {
  owner: 'bg-ink text-paper',
  admin: 'bg-signal-50 text-signal-700',
  member: 'bg-paper text-ink-muted border border-paper-line',
};

export default function TeamMembersList({ members }) {
  if (!members.length) {
    return <p className="text-sm text-ink-muted">No team members yet.</p>;
  }

  return (
    <ul className="divide-y divide-paper-line rounded-lg border border-paper-line bg-paper-raised">
      {members.map((m) => (
        <li key={m.id} className="flex items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="h-9 w-9 flex-none rounded-full bg-signal-50 text-signal-700 text-xs font-mono flex items-center justify-center">
              {initials(m.email)}
            </span>
            <span className="text-sm text-ink truncate">{m.email}</span>
          </div>
          <span className={`flex-none text-xs font-mono px-2.5 py-1 rounded-full capitalize ${ROLE_STYLES[m.role] || ROLE_STYLES.member}`}>
            {m.role}
          </span>
        </li>
      ))}
    </ul>
  );
}
