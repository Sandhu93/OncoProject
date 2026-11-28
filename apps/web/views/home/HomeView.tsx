import Link from 'next/link';

import type { QueueItem } from '@oncotrack/contracts';

import { chartHref } from '@/views/charts/ChartTable';

import { chartsText, type PhaseCount } from './phases';
import type { Shortcut, TileData } from './roles';

const card = 'rounded-xl border border-line bg-surface';

/** One number with a plain label under it. */
function Tile({ label, value, note, strong = false }: TileData) {
  return (
    <div className={`${card} p-4`}>
      <p className={`text-3xl font-bold leading-tight ${strong ? 'text-brand' : ''}`}>{value}</p>
      <p className="mt-1 text-sm font-semibold">{label}</p>
      <p className="text-sm text-muted">{note}</p>
    </div>
  );
}

/** The numbers worth a glance: two across on a phone, then as many as there are on a wide screen. */
export function HomeTiles({ tiles }: { tiles: readonly TileData[] }) {
  return (
    <section
      aria-label="Totals"
      className={`grid grid-cols-2 gap-3 sm:gap-4 ${tiles.length >= 5 ? 'sm:grid-cols-3 lg:grid-cols-5' : 'lg:grid-cols-4'}`}
    >
      {tiles.map(tile => (
        <Tile key={tile.label} {...tile} />
      ))}
    </section>
  );
}

/** One main button and a few quieter links: where a person is likely to go next. */
export function Shortcuts({ shortcuts }: { shortcuts: readonly Shortcut[] }) {
  if (shortcuts.length === 0) return null;

  return (
    <nav aria-label="Shortcuts" className="flex flex-wrap gap-2">
      {shortcuts.map(shortcut => (
        <Link
          key={shortcut.href}
          href={shortcut.href}
          className={
            shortcut.primary
              ? 'inline-flex h-11 items-center justify-center rounded-[10px] bg-brand px-5 text-[15px] font-semibold text-brand-ink hover:opacity-90'
              : 'inline-flex h-11 items-center justify-center rounded-[10px] border border-line bg-surface px-4 text-[15px] font-semibold hover:bg-brand-soft'
          }
        >
          {shortcut.label}
        </Link>
      ))}
    </nav>
  );
}

/** Where the open charts are, phase by phase. The bar is for the eye; the words carry the meaning. */
export function PhaseBars({ phases, total }: { phases: readonly PhaseCount[]; total: number }) {
  const most = Math.max(1, ...phases.map(phase => phase.open));

  return (
    <section aria-labelledby="where" className={`${card} p-5`}>
      <h2 id="where" className="text-lg font-semibold">
        Where the {total} open {total === 1 ? 'chart is' : 'charts are'}
      </h2>
      <ul className="mt-4 flex flex-col gap-4">
        {phases.map(phase => (
          <li key={phase.name}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <span className="font-medium">{phase.name}</span>
              <span className="text-sm text-muted">
                {chartsText(phase.open)}
                {phase.stalled > 0 && <span className="font-semibold text-warn">, {phase.stalled} stuck</span>}
              </span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-line" aria-hidden="true">
              <div className="h-full rounded-full bg-brand" style={{ width: `${(phase.open / most) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm">
        <Link href="/stages" className="font-semibold text-brand underline-offset-4 hover:underline">
          See every stage
        </Link>
      </p>
    </section>
  );
}

/** Charts that have waited too long with someone else: the longest first, with who has them. */
export function StuckList({
  items,
  stallDays,
  total,
}: {
  items: readonly QueueItem[];
  stallDays: number;
  total: number;
}) {
  if (items.length === 0) return null;

  return (
    <section aria-labelledby="stuck" className={card}>
      <div className="px-5 pt-5">
        <h2 id="stuck" className="text-lg font-semibold">
          Stuck with someone else
        </h2>
        <p className="mt-1 text-sm text-muted">Waiting more than {stallDays} days. A gentle nudge may help.</p>
      </div>
      <ul className="mt-3 divide-y divide-line border-t border-line" aria-label="Stuck charts">
        {items.map(item => (
          <li key={item.rtNumber} className="flex flex-col gap-1 px-5 py-3 sm:flex-row sm:items-center sm:gap-4">
            <Link
              href={chartHref(item.rtNumber)}
              className="font-mono font-semibold text-brand underline-offset-4 hover:underline"
            >
              {item.rtNumber}
            </Link>
            <span className="flex-1 text-sm">{item.stage.label}</span>
            <span className="text-sm text-muted">
              {item.waitingOn}, {item.daysInStage} days
            </span>
          </li>
        ))}
      </ul>
      {total > items.length && (
        <p className="border-t border-line px-5 py-3 text-sm">
          <Link href="/overview?filter=stalled" className="inline-block py-1 font-semibold text-brand hover:underline">
            Show all {total} stuck charts
          </Link>
        </p>
      )}
    </section>
  );
}
