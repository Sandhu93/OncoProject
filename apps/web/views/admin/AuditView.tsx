import Link from 'next/link';

import type { AuditList } from '@oncotrack/contracts';

import { formatDateTime } from '@/utils/format';

import { chartHref } from '@/views/charts/ChartTable';

export interface AuditFilters {
  rt: string;
  action: string;
  person: string;
  from: string;
  to: string;
}

/** "STAFF_PASSWORD_RESET" read as "Staff password reset". */
export const actionLabel = (action: string): string => {
  const words = action.toLowerCase().replaceAll('_', ' ');

  return words.charAt(0).toUpperCase() + words.slice(1);
};

const INPUT = 'min-h-11 rounded-[10px] border border-line bg-surface px-3 py-2 text-base';

/** A plain GET form, so a filtered view can be bookmarked or shared. */
export function AuditFilterForm({ filters, actions }: { filters: AuditFilters; actions: readonly string[] }) {
  const filtered = Object.values(filters).some(Boolean);

  return (
    <details open={filtered} className="rounded-xl border border-line bg-surface px-4 py-3 lg:open:border-0">
      <summary className="min-h-11 cursor-pointer py-2 font-semibold">Filter the trail</summary>
      <form method="get" action="/audit" role="search" className="mt-3 flex flex-wrap items-end gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="rt" className="text-sm font-medium">
            RT number
          </label>
          <input id="rt" name="rt" defaultValue={filters.rt} maxLength={40} autoComplete="off" className={INPUT} />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="action" className="text-sm font-medium">
            What happened
          </label>
          <select id="action" name="action" defaultValue={filters.action} className={INPUT}>
            <option value="">Anything</option>
            {actions.map(action => (
              <option key={action} value={action}>
                {actionLabel(action)}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="person" className="text-sm font-medium">
            Who
          </label>
          <input
            id="person"
            name="person"
            defaultValue={filters.person}
            maxLength={60}
            autoComplete="off"
            className={INPUT}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="from" className="text-sm font-medium">
            From
          </label>
          <input id="from" name="from" type="date" defaultValue={filters.from} className={INPUT} />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="to" className="text-sm font-medium">
            To
          </label>
          <input id="to" name="to" type="date" defaultValue={filters.to} className={INPUT} />
        </div>
        <button
          type="submit"
          className="min-h-11 rounded-[10px] bg-brand px-5 py-2 font-medium text-brand-ink hover:opacity-90"
        >
          Search
        </button>
      </form>
    </details>
  );
}

/** The audit trail, newest first. Each entry can be opened to show the values before and after. */
export default function AuditView({ list }: { list: AuditList }) {
  if (list.items.length === 0) {
    return <p role="status">Nothing in the audit trail matches this search.</p>;
  }

  return (
    <ul aria-label="Audit trail" className="flex flex-col gap-2">
      {list.items.map(entry => {
        const hasValues = entry.before != null || entry.after != null;

        return (
          <li key={entry.id} className="rounded-xl border border-line bg-surface p-3">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-semibold">{actionLabel(entry.action)}</span>
              {entry.rtNumber && (
                <Link href={chartHref(entry.rtNumber)} className="text-sm underline underline-offset-4">
                  {entry.rtNumber}
                </Link>
              )}
              <span className="ml-auto text-sm text-muted">{formatDateTime(entry.occurredAt)}</span>
            </div>
            <p className="text-sm text-muted">
              {entry.actorName ?? 'The system'}
              {entry.actorRoles.length > 0 && ` (${entry.actorRoles.join(', ').toLowerCase().replaceAll('_', ' ')})`}
              {' · '}
              {entry.entityType.toLowerCase().replaceAll('_', ' ')}
            </p>
            {hasValues && (
              <details className="mt-1">
                <summary className="cursor-pointer text-sm underline underline-offset-4">Values</summary>
                <pre tabIndex={0} className="mt-2 overflow-x-auto rounded bg-background p-3 text-xs">
                  {JSON.stringify({ before: entry.before ?? null, after: entry.after ?? null }, null, 2)}
                </pre>
              </details>
            )}
          </li>
        );
      })}
    </ul>
  );
}
