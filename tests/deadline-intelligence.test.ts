import { describe, expect, it } from 'vitest';
import type { ApplicationItem } from '../src/types';
import {
  buildDeadlineCalendar,
  buildDeadlineCsv,
  buildDeadlineIntelligence,
} from '../src/lib/deadlineIntelligence';

function application(overrides: Partial<ApplicationItem> = {}): ApplicationItem {
  return {
    id: 'app-1',
    opportunityId: null,
    customTitle: 'Global Scholarship',
    organization: 'Example Foundation',
    status: 'preparing',
    deadline: '2026-12-04',
    notes: '',
    checklist: [{ id: 'c1', label: 'Personal statement', done: false }],
    activity: [],
    priority: 'high',
    documents: [{ id: 'd1', applicationId: 'app-1', docName: 'Transcript', docType: 'required', isReady: false, notes: '', updatedAt: '2026-12-01T00:00:00Z' }],
    createdAt: '2026-12-01T00:00:00Z',
    updatedAt: '2026-12-01T00:00:00Z',
    ...overrides,
  };
}

describe('deadline intelligence', () => {
  const now = new Date('2026-12-02T12:00:00.000Z');

  it('ranks close, incomplete applications as the highest risk', () => {
    const result = buildDeadlineIntelligence([
      application({ id: 'later', deadline: '2027-01-20', priority: 'low' }),
      application({ id: 'urgent', deadline: '2026-12-03', priority: 'high' }),
    ], now);

    expect(result.insights[0].application.id).toBe('urgent');
    expect(result.insights[0].risk).toBe('critical');
    expect(result.insights[0].readinessPercent).toBe(0);
  });

  it('identifies overlapping deadlines within two days', () => {
    const result = buildDeadlineIntelligence([
      application({ id: 'a', deadline: '2026-12-04' }),
      application({ id: 'b', deadline: '2026-12-05' }),
      application({ id: 'c', deadline: '2027-01-15' }),
    ], now);

    expect(result.conflicts).toHaveLength(1);
    expect(result.conflicts[0].label).toBe('Deadlines only 1 day apart');
  });

  it('does not treat submitted and completed applications as active deadlines', () => {
    const result = buildDeadlineIntelligence([
      application({ status: 'submitted', deadline: '2026-12-03' }),
      application({ status: 'accepted', deadline: '2026-12-03' }),
      application({ status: 'rejected', deadline: '2026-12-03' }),
    ], now);

    expect(result.insights).toHaveLength(0);
    expect(result.dueWithinSevenDays).toBe(0);
  });

  it('keeps readiness unknown when no checklist or documents exist', () => {
    const result = buildDeadlineIntelligence([
      application({ checklist: [], documents: [] }),
    ], now);

    expect(result.insights[0].readinessPercent).toBeNull();
    expect(result.insights[0].nextAction).toContain('Confirm the official requirements');
  });

  it('ignores invalid dates rather than manufacturing urgency', () => {
    const result = buildDeadlineIntelligence([
      application({ deadline: '2026-02-31' }),
      application({ id: 'bad', deadline: 'unknown' }),
    ], now);

    expect(result.insights).toHaveLength(0);
  });

  it('exports quoted CSV and calendar-safe date ranges', () => {
    const insights = buildDeadlineIntelligence([
      application({ customTitle: 'Scholarship, North America', deadline: '2026-12-04' }),
    ], now).insights;

    const csv = buildDeadlineCsv(insights);
    const ics = buildDeadlineCalendar(insights);

    expect(csv).toContain('"Scholarship, North America"');
    expect(ics).toContain('DTSTART;VALUE=DATE:20261204');
    expect(ics).toContain('DTEND;VALUE=DATE:20261205');
    expect(ics).toContain('SUMMARY:Application deadline: Scholarship\\, North America');
  });
});
