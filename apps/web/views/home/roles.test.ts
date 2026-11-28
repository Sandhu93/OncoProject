import type { ChartQueue, ClinicalRole, QueueItem } from '@oncotrack/contracts';
import { describe, expect, it } from 'vitest';

import { navFor } from '../layout/nav';

import { homeFor, primaryRole, shortcutsFor, tilesFor } from './roles';

const item = (change: Partial<QueueItem> = {}): QueueItem => ({
  rtNumber: 'RT/1',
  priority: 'ROUTINE',
  stage: { code: 'CONTOURING', label: 'Contouring' },
  phase: 'Contouring',
  stageNumber: 5,
  stageCount: 14,
  daysInStage: 2,
  stalled: false,
  needsYou: true,
  nextStep: 'Submit contouring',
  waitingOn: 'Junior resident',
  assignedTo: null,
  assignedToYou: false,
  dateLine: null,
  treatmentDay: null,
  sessionsDone: null,
  plannedSessions: 25,
  weeklyMissing: [],
  ...change,
});

const queueOf = (items: QueueItem[]): ChartQueue => ({
  stallDays: 3,
  weekEnding: '2026-11-28',
  items,
  stages: [],
  totals: { open: 9, gettingReady: 4, stalled: 2, inTreatment: 3, saturdayUpdatesToCome: 5 },
});

describe('which home a person gets', () => {
  it('picks the first role they hold, consultant first', () => {
    expect(primaryRole(['RADIOGRAPHER', 'CONSULTANT'])).toBe('CONSULTANT');
    expect(primaryRole(['RADIOGRAPHER', 'JUNIOR_RESIDENT'])).toBe('JUNIOR_RESIDENT');
    expect(primaryRole([])).toBeNull();
  });

  it('lists stuck charts only for the consultant, whose job is to oversee', () => {
    expect(homeFor(['CONSULTANT']).showStuck).toBe(true);
    for (const role of ['PHYSICIST', 'SENIOR_RESIDENT', 'JUNIOR_RESIDENT', 'RADIOGRAPHER'] as ClinicalRole[]) {
      expect(homeFor([role]).showStuck).toBe(false);
      expect(homeFor([role]).tagline.length).toBeGreaterThan(10);
      expect(homeFor([role]).allClear.length).toBeGreaterThan(10);
    }
  });
});

describe('the numbers on each home', () => {
  it('shows the consultant five totals across the department', () => {
    const mine = [item({ priority: 'URGENT' }), item()];
    const tiles = tilesFor(['CONSULTANT'], queueOf(mine), mine, 3);

    expect(tiles.map(tile => tile.label)).toEqual([
      'Open charts',
      'Waiting for you',
      'Stuck 3+ days',
      'In treatment',
      'Saturday updates due',
    ]);
    expect(tiles[1]).toMatchObject({ value: 2, note: '1 urgent' });
    expect(tiles[2]?.value).toBe(2);
  });

  it('shows everyone else four numbers about their own corner, with how long the longest has waited', () => {
    const mine = [item({ daysInStage: 6, rtNumber: 'RT/OLD' }), item({ daysInStage: 1 })];
    const tiles = tilesFor(['PHYSICIST'], queueOf(mine), mine, 3);

    expect(tiles.map(tile => tile.label)).toEqual([
      'Waiting for you',
      'Longest wait (days)',
      'In treatment',
      'Open charts',
    ]);
    expect(tiles[1]).toMatchObject({ value: 6, note: 'RT/OLD' });
  });

  it('counts the Saturday updates a radiographer still owes', () => {
    const items = [
      item({ weeklyMissing: ['RADIOGRAPHER', 'JUNIOR_RESIDENT'] }),
      item({ weeklyMissing: ['JUNIOR_RESIDENT'] }),
      item({ weeklyMissing: ['RADIOGRAPHER'] }),
    ];
    const tiles = tilesFor(['RADIOGRAPHER'], queueOf(items), [], 3);
    const owed = tiles.find(tile => tile.label === 'Saturday updates you owe');

    expect(owed).toMatchObject({ value: 2, note: '2 charts' });
    expect(tiles.find(tile => tile.label === 'Longest wait (days)')).toMatchObject({
      value: 0,
      note: 'nothing waiting',
    });
  });

  it('says all in when a junior resident owes none', () => {
    const owed = tilesFor(['JUNIOR_RESIDENT'], queueOf([]), [], 3).find(tile => tile.label.startsWith('Saturday'));

    expect(owed).toMatchObject({ value: 0, note: 'all in' });
  });
});

describe('shortcuts and navigation by role', () => {
  it('offers the consultant a new chart, and reports only with the access', () => {
    expect(shortcutsFor(['CONSULTANT'], []).map(s => s.label)).toEqual(['Issue a new chart', 'Calendar']);
    expect(shortcutsFor(['CONSULTANT'], ['EXPORT_REPORTS']).map(s => s.label)).toContain('Reports');
    expect(shortcutsFor(['RADIOGRAPHER'], [])[0]).toMatchObject({ href: '/calendar', primary: true });
    expect(shortcutsFor([], [])).toEqual([]);
  });

  it('puts what a role uses daily in the bar and everything else in the menu', () => {
    const radiographer = navFor(['RADIOGRAPHER'], []);

    expect(radiographer.primary.map(i => i.label)).toEqual(['Home', 'Calendar', 'Charts', 'Saturday updates']);
    expect(radiographer.more.map(i => i.label)).toEqual(['Overview', 'Stages', 'Workflow']);

    const physicist = navFor(['PHYSICIST'], []);

    expect(physicist.primary.map(i => i.label)).toEqual(['Home', 'Charts', 'Stages']);
    expect(physicist.more.map(i => i.label)).toEqual(['Calendar', 'Saturday updates', 'Overview', 'Workflow']);
  });

  it('leaves out what a person may not open, and keeps every page reachable', () => {
    const consultant = navFor(['CONSULTANT'], ['EXPORT_REPORTS', 'MANAGE_STAFF', 'VIEW_AUDIT']);
    const labels = [...consultant.primary, ...consultant.more].map(i => i.label);

    expect(consultant.primary.map(i => i.label)).toContain('Reports');
    expect(labels).toEqual(expect.arrayContaining(['Staff', 'Audit trail', 'Overview', 'Stages', 'Workflow']));
    expect(new Set(labels).size).toBe(labels.length);
    expect(navFor(['CONSULTANT'], []).primary.map(i => i.label)).not.toContain('Reports');
  });
});
