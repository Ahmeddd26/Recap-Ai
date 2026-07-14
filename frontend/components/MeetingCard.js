import Link from 'next/link';
import StatusBadge from './StatusBadge';
import { formatDate, formatDuration } from '@/lib/utils';

export default function MeetingCard({ meeting }) {
  return (
    <Link
      href={`/meetings/${meeting.id}`}
      className="block rounded-lg border border-paper-line bg-paper-raised p-6 shadow-card hover:shadow-pop hover:border-signal-100 transition-all duration-200"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="font-display text-lg text-ink truncate">{meeting.title}</h3>
          <p className="mt-1 text-xs font-mono text-ink-muted">
            {formatDate(meeting.created_at)}
            {meeting.duration_seconds ? ` · ${formatDuration(meeting.duration_seconds)}` : ''}
          </p>
        </div>
        <StatusBadge status={meeting.status} />
      </div>

      {meeting.summary && (
        <p className="mt-4 text-sm text-ink-muted line-clamp-2">{meeting.summary}</p>
      )}

      <div className="mt-5 flex items-center justify-between">
        <span className="text-xs text-ink-muted">
          {meeting.action_item_count ?? 0} action item{meeting.action_item_count === 1 ? '' : 's'}
        </span>
        <span className="text-xs font-medium text-signal-600">View meeting →</span>
      </div>
    </Link>
  );
}
