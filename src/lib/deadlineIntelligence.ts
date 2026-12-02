import type { ApplicationItem } from '../types';

const DAY_MS = 86_400_000;
const ACTIVE_STATUSES = new Set<ApplicationItem['status']>(['researching', 'preparing']);

export type DeadlineRisk = 'overdue' | 'critical' | 'high' | 'watch' | 'planned';

export interface DeadlineInsight {
  application: ApplicationItem;
  daysRemaining: number;
  readinessPercent: number | null;
  pendingChecklist: number;
  missingDocuments: number;
  riskScore: number;
  risk: DeadlineRisk;
  nextAction: string;
}

export interface DeadlineConflict {
  dateGap: number;
  left: DeadlineInsight;
  right: DeadlineInsight;
  label: string;
}

export interface DeadlineIntelligence {
  insights: DeadlineInsight[];
  conflicts: DeadlineConflict[];
  dueWithinSevenDays: number;
  overdue: number;
  critical: number;
  readyDocuments: number;
  totalDocuments: number;
  nextSevenDays: Array<{ date: string; count: number }>;
}

function parseDateOnly(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec((value || '').slice(0, 10));
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) return null;
  return date;
}

function dayStamp(date: Date): number {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

function scoreFor(daysRemaining: number, priority: ApplicationItem['priority'], readiness: number | null): number {
  const urgency = daysRemaining < 0
    ? 100
    : daysRemaining <= 2
      ? 90
      : daysRemaining <= 7
        ? 78
        : daysRemaining <= 14
          ? 62
          : daysRemaining <= 30
            ? 42
            : 20;
  const priorityBoost = priority === 'high' ? 8 : priority === 'medium' ? 4 : 0;
  const preparationBoost = readiness === null ? 0 : readiness < 50 ? 10 : readiness < 80 ? 5 : 0;
  return Math.min(100, urgency + priorityBoost + preparationBoost);
}

function riskFor(daysRemaining: number): DeadlineRisk {
  if (daysRemaining < 0) return 'overdue';
  if (daysRemaining <= 2) return 'critical';
  if (daysRemaining <= 7) return 'high';
  if (daysRemaining <= 14) return 'watch';
  return 'planned';
}

function nextAction(application: ApplicationItem, pendingChecklist: number, missingDocuments: number, daysRemaining: number): string {
  if (daysRemaining < 0) return 'Deadline has passed. Check the official provider page for late-submission rules before taking action.';
  if (application.checklist.length === 0 && application.documents.length === 0) return 'Confirm the official requirements and add the required preparation checklist.';
  if (missingDocuments > 0) return 'Review ' + missingDocuments + ' document' + (missingDocuments === 1 ? '' : 's') + ' still marked as not ready.';
  if (pendingChecklist > 0) return 'Complete the ' + pendingChecklist + ' remaining checklist step' + (pendingChecklist === 1 ? '' : 's') + '.';
  if (application.status === 'researching') return 'Confirm the official requirements and move this application into preparation.';
  return 'Review the final application details and submit before the official deadline.';
}

export function buildDeadlineIntelligence(
  applications: ApplicationItem[],
  now: Date = new Date()
): DeadlineIntelligence {
  const today = dayStamp(now);
  const insights: DeadlineInsight[] = [];

  for (const application of applications) {
    if (!ACTIVE_STATUSES.has(application.status)) continue;
    const deadline = parseDateOnly(application.deadline);
    if (!deadline) continue;
    const daysRemaining = Math.round((dayStamp(deadline) - today) / DAY_MS);
    const pendingChecklist = application.checklist.filter((item) => !item.done).length;
    const missingDocuments = application.documents.filter((item) => !item.isReady).length;
    const totalTasks = application.checklist.length + application.documents.length;
    const completedTasks =
      application.checklist.filter((item) => item.done).length +
      application.documents.filter((item) => item.isReady).length;
    const readinessPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : null;
    const riskScore = scoreFor(daysRemaining, application.priority, readinessPercent);

    insights.push({
      application,
      daysRemaining,
      readinessPercent,
      pendingChecklist,
      missingDocuments,
      riskScore,
      risk: riskFor(daysRemaining),
      nextAction: nextAction(application, pendingChecklist, missingDocuments, daysRemaining),
    });
  }

  insights.sort((a, b) =>
    b.riskScore - a.riskScore ||
    a.daysRemaining - b.daysRemaining ||
    a.application.customTitle.localeCompare(b.application.customTitle)
  );

  const conflicts: DeadlineConflict[] = [];
  for (let i = 0; i < insights.length; i += 1) {
    for (let j = i + 1; j < insights.length; j += 1) {
      const left = insights[i];
      const right = insights[j];
      const dateGap = Math.abs(left.daysRemaining - right.daysRemaining);
      if (dateGap <= 2) {
        conflicts.push({
          dateGap,
          left,
          right,
          label: dateGap === 0 ? 'Same-day deadlines' : 'Deadlines only ' + dateGap + ' day' + (dateGap === 1 ? '' : 's') + ' apart',
        });
      }
    }
  }

  const totalDocuments = applications.reduce((sum, item) => sum + item.documents.length, 0);
  const readyDocuments = applications.reduce(
    (sum, item) => sum + item.documents.filter((doc) => doc.isReady).length,
    0
  );

  const nextSevenDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today + index * DAY_MS);
    const dateKey = date.toISOString().slice(0, 10);
    return {
      date: dateKey,
      count: insights.filter((item) => {
        const target = new Date(today + item.daysRemaining * DAY_MS).toISOString().slice(0, 10);
        return target === dateKey;
      }).length,
    };
  });

  return {
    insights,
    conflicts,
    dueWithinSevenDays: insights.filter((item) => item.daysRemaining >= 0 && item.daysRemaining <= 7).length,
    overdue: insights.filter((item) => item.daysRemaining < 0).length,
    critical: insights.filter((item) => item.daysRemaining >= 0 && item.daysRemaining <= 2).length,
    readyDocuments,
    totalDocuments,
    nextSevenDays,
  };
}

function csvCell(value: string): string {
  return '"' + value.replace(/"/g, '""') + '"';
}

export function buildDeadlineCsv(insights: DeadlineInsight[]): string {
  const rows = [
    ['Application', 'Organization', 'Status', 'Deadline', 'Days remaining', 'Priority', 'Readiness %', 'Risk score', 'Next action'],
    ...insights.map((item) => [
      item.application.customTitle,
      item.application.organization,
      item.application.status,
      item.application.deadline,
      String(item.daysRemaining),
      item.application.priority,
      item.readinessPercent === null ? 'Not assessed' : String(item.readinessPercent),
      String(item.riskScore),
      item.nextAction,
    ]),
  ];
  return rows.map((row) => row.map(csvCell).join(',')).join('\r\n');
}

function icsEscape(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
}

function nextDateKey(value: string): string {
  const date = parseDateOnly(value);
  return date
    ? new Date(dayStamp(date) + DAY_MS).toISOString().slice(0, 10).replace(/-/g, '')
    : value.slice(0, 10).replace(/-/g, '');
}

export function buildDeadlineCalendar(insights: DeadlineInsight[]): string {
  const events = insights.map((item) => {
    const date = item.application.deadline.slice(0, 10).replace(/-/g, '');
    const title = icsEscape('Application deadline: ' + item.application.customTitle);
    const description = icsEscape(item.application.organization + '. Priority: ' + item.application.priority + '. ' + item.nextAction);
    return [
      'BEGIN:VEVENT',
      'UID:' + icsEscape(item.application.id) + '@proofpath-ai',
      'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''),
      'DTSTART;VALUE=DATE:' + date,
      'DTEND;VALUE=DATE:' + nextDateKey(item.application.deadline),
      'SUMMARY:' + title,
      'DESCRIPTION:' + description,
      'END:VEVENT',
    ].join('\r\n');
  });
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ProofPath AI//Deadline Intelligence//EN', ...events, 'END:VCALENDAR'].join('\r\n');
}
