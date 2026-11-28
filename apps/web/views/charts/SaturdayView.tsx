import Link from 'next/link';

import type { ChartQueue, ClinicalRole } from '@oncotrack/contracts';

import { formatDay } from '@/utils/format';
import { ROLE_LABELS } from '@/utils/labels';

import { chartHref } from './ChartTable';

/** The roles that post a Saturday update, as the treatment stage asks for them. */
const WEEKLY_ROLES: readonly ClinicalRole[] = ['JUNIOR_RESIDENT', 'RADIOGRAPHER'];

/** Who has posted this week's Saturday update on each chart in treatment, and the final updates still owed. */
export default function SaturdayView({ queue }: { queue: ChartQueue }) {
  const treating = queue.items.filter(item => item.stage.code === 'TREATMENT_IN_PROGRESS');
  const finishing = queue.items.filter(item => item.stage.code === 'TREATMENT_COMPLETED');
  const owed = treating.reduce((sum, item) => sum + item.weeklyMissing.length, 0);

  return (
    <div className="flex flex-col gap-8">
      <p>
        Week ending <strong>{formatDay(queue.weekEnding)}</strong>:{' '}
        {owed === 0
          ? 'every Saturday update is in.'
          : `${owed} ${owed === 1 ? 'update is' : 'updates are'} still to come.`}
      </p>

      <section aria-labelledby="in-treatment" className="flex flex-col gap-3">
        <h2 id="in-treatment" className="text-lg font-semibold">
          In treatment
        </h2>
        {treating.length === 0 ? (
          <p className="text-sm text-muted">No chart is in treatment.</p>
        ) : (
          <ul aria-label="Saturday updates for each chart in treatment" className="flex flex-col gap-3">
            {treating.map(item => (
              <li
                key={item.rtNumber}
                className={`flex flex-col gap-3 rounded-xl border bg-surface p-4 sm:flex-row sm:items-center ${item.needsYou ? 'border-2 border-brand' : 'border-line'}`}
              >
                <div className="flex flex-1 flex-wrap items-baseline gap-x-4 gap-y-1">
                  <Link
                    href={chartHref(item.rtNumber)}
                    className="font-mono text-lg font-bold text-brand underline-offset-4 hover:underline"
                  >
                    {item.rtNumber}
                  </Link>
                  <span className="text-sm text-muted">
                    Sessions {item.sessionsDone ?? 0}
                    {item.plannedSessions !== null && ` of ${item.plannedSessions}`}
                  </span>
                </div>
                <ul aria-label="Who has posted" className="flex flex-wrap gap-2">
                  {WEEKLY_ROLES.map(role => {
                    const missing = item.weeklyMissing.includes(role);

                    return (
                      <li
                        key={role}
                        className={`rounded-full px-3 py-1 text-sm ${missing ? 'bg-warn-soft font-semibold text-warn' : 'bg-ok-soft text-ok'}`}
                      >
                        {ROLE_LABELS[role]}: {missing ? 'Not yet' : 'Posted'}
                      </li>
                    );
                  })}
                </ul>
                {item.needsYou && (
                  <Link
                    href={chartHref(item.rtNumber)}
                    aria-label={`Post the update on ${item.rtNumber}`}
                    className="inline-flex h-11 items-center justify-center rounded-[10px] bg-brand px-5 text-[15px] font-semibold text-brand-ink hover:opacity-90"
                  >
                    Yours to post
                  </Link>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="finishing" className="flex flex-col gap-3">
        <h2 id="finishing" className="text-lg font-semibold">
          Treatment finished, final updates owed
        </h2>
        {finishing.length === 0 ? (
          <p className="text-sm text-muted">None.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {finishing.map(item => (
              <li key={item.rtNumber} className="rounded-xl border border-line bg-surface p-4">
                <Link
                  href={chartHref(item.rtNumber)}
                  className="font-medium text-brand underline-offset-4 hover:underline"
                >
                  {item.rtNumber}
                </Link>{' '}
                waiting on {item.waitingOn}
                {item.needsYou && <strong> · yours to post</strong>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
