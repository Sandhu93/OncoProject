import Link from 'next/link';

import type { Calendar, CalendarEntry } from '@oncotrack/contracts';

import { formatDay, formatWeekday, shiftDay } from '@/utils/format';

import { chartHref } from './ChartTable';

const KIND_LABELS: Record<CalendarEntry['kind'], string> = {
  MOULD: 'Mould',
  CT_SIM: 'CT Sim',
  FIRST_TREATMENT: 'First treatment',
};

/** One appointment: when, what, which chart, and whether it has been recorded as done. */
function Entry({ entry, showDate }: { entry: CalendarEntry; showDate?: boolean }) {
  return (
    <li className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4">
      {showDate && <span className="text-sm font-medium sm:w-24">{formatWeekday(entry.date)}</span>}
      <span className="flex items-center gap-3">
        <span className="w-14 font-semibold tabular-nums">{entry.time || '—'}</span>
        <span className="rounded bg-brand-soft px-2 py-0.5 text-sm font-semibold text-brand">
          {KIND_LABELS[entry.kind]}
        </span>
      </span>
      <span className="flex flex-wrap items-baseline gap-x-3">
        <Link
          href={chartHref(entry.rtNumber)}
          className="font-mono font-semibold text-brand underline-offset-4 hover:underline"
        >
          {entry.rtNumber}
        </Link>
        {entry.resource && <span className="text-sm">{entry.resource}</span>}
      </span>
      <span className={`text-sm sm:ml-auto ${entry.done ? 'font-medium text-ok' : 'text-muted'}`}>
        {entry.done ? 'Done' : 'Not recorded as done'} · {entry.stage.label}
      </span>
    </li>
  );
}

const BUTTON =
  'inline-flex min-h-11 items-center justify-center rounded-[10px] border border-line bg-surface px-4 text-[15px] font-semibold hover:bg-brand-soft';

/** Mould, CT Sim and first-treatment appointments by day, with a way to move a fortnight at a time. */
export default function CalendarView({ calendar }: { calendar: Calendar }) {
  const span = calendar.days.length;
  const previous = shiftDay(calendar.from, -span);
  const next = shiftDay(calendar.from, span);
  const booked = calendar.days.reduce((sum, day) => sum + day.entries.length, 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <nav aria-label="Dates" className="flex flex-wrap gap-2">
          <Link href={`/calendar?from=${previous}`} className={BUTTON}>
            Previous {span} days
          </Link>
          <Link href="/calendar" className={`${BUTTON} !border-brand !bg-brand !text-brand-ink`}>
            Today
          </Link>
          <Link href={`/calendar?from=${next}`} className={BUTTON}>
            Next {span} days
          </Link>
        </nav>
        <p className="text-sm text-muted">
          {formatDay(calendar.from)} to {formatDay(calendar.to)}: {booked}{' '}
          {booked === 1 ? 'appointment' : 'appointments'}
        </p>
      </div>

      {calendar.late.length > 0 && (
        <section aria-labelledby="late" className="rounded-xl border border-danger bg-danger-soft py-4">
          <div className="px-4">
            <h2 id="late" className="text-lg font-semibold">
              Not recorded as done
            </h2>
            <p className="mt-1 text-sm text-muted">
              These dates have passed. Record the step on the chart, or give new dates.
            </p>
          </div>
          <ul className="mt-2 divide-y divide-line">
            {calendar.late.map(entry => (
              <Entry key={`${entry.rtNumber}-${entry.kind}`} entry={entry} showDate />
            ))}
          </ul>
        </section>
      )}

      <ol aria-label="Days" className="flex flex-col gap-3">
        {calendar.days.map(day => (
          <li
            key={day.date}
            aria-label={formatWeekday(day.date)}
            className={`rounded-xl border bg-surface ${day.date === calendar.today ? 'border-2 border-brand' : 'border-line'}`}
          >
            <h2 className="px-4 pt-3 text-base font-semibold">
              {formatWeekday(day.date)}
              {day.date === calendar.today && (
                <span className="ml-2 rounded bg-brand-soft px-2 py-0.5 text-sm font-semibold text-brand">(today)</span>
              )}
            </h2>
            {day.entries.length === 0 ? (
              <p className="px-4 pb-3 pt-1 text-sm text-muted">Nothing booked.</p>
            ) : (
              <ul className="mt-1 divide-y divide-line">
                {day.entries.map(entry => (
                  <Entry key={`${entry.rtNumber}-${entry.kind}`} entry={entry} />
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
