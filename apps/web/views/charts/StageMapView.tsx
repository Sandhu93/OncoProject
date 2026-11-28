import Link from 'next/link';

import type { StageSummary } from '@oncotrack/contracts';

import { chartHref } from './ChartTable';

/** Every stage of the workflow in order, grouped by phase, with the charts in each. */
export default function StageMapView({ stages }: { stages: readonly StageSummary[] }) {
  const phases: { name: string; stages: StageSummary[] }[] = [];

  for (const stage of stages) {
    const name = stage.phase ?? 'Other';
    const last = phases.at(-1);

    if (last?.name === name) last.stages.push(stage);
    else phases.push({ name, stages: [stage] });
  }

  if (stages.length === 0) {
    return <p role="status">No workflow is active yet.</p>;
  }

  return (
    <div className="flex flex-col gap-8">
      {phases.map(phase => (
        <section key={phase.name} aria-label={phase.name} className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">{phase.name}</h2>
          <ol className="flex flex-col gap-2">
            {phase.stages.map(stage => (
              <li
                key={stage.code}
                aria-label={stage.label}
                className="flex flex-col gap-2 rounded-xl border border-line bg-surface p-4 sm:flex-row sm:items-baseline sm:gap-4"
              >
                <span className="flex flex-1 items-baseline gap-3">
                  <span className="w-6 text-sm text-muted">{stage.position}</span>
                  <span className="font-semibold">{stage.label}</span>
                </span>
                <span className="text-sm sm:w-40">
                  {stage.open} open
                  {stage.stalled > 0 && <strong className="ml-2 text-warn">{stage.stalled} stalled</strong>}
                </span>
                {stage.charts.length > 0 && (
                  <span className="flex flex-wrap gap-x-3 gap-y-1 sm:w-64">
                    {stage.charts.map(rtNumber => (
                      <Link
                        key={rtNumber}
                        href={chartHref(rtNumber)}
                        className="font-mono font-medium text-brand underline-offset-4 hover:underline"
                      >
                        {rtNumber}
                      </Link>
                    ))}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
