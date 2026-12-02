import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileDown,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import type { ApplicationItem } from '../types';
import {
  buildDeadlineCalendar,
  buildDeadlineCsv,
  buildDeadlineIntelligence,
  type DeadlineInsight,
} from '../lib/deadlineIntelligence';

const riskStyles = {
  overdue: 'border-[#E7B6B2] bg-[#FCEFED] text-[#8B322E] dark:border-[#663D39] dark:bg-[#2B1B1A] dark:text-[#F2B7B1]',
  critical: 'border-[#E7C99C] bg-[#FBF3E5] text-[#8B5A17] dark:border-[#67502C] dark:bg-[#2B2418] dark:text-[#F1D58A]',
  high: 'border-[#E9D9A7] bg-[#FAF7E9] text-[#786018] dark:border-[#675A32] dark:bg-[#292617] dark:text-[#E8D48B]',
  watch: 'border-[#D7E3CF] bg-[#F2F7ED] text-[#48623D] dark:border-[#40573B] dark:bg-[#1B281C] dark:text-[#B9D7A4]',
  planned: 'border-[#DDE3D8] bg-[#F7F9F4] text-[#5E6B5B] dark:border-[#344339] dark:bg-[#1B241D] dark:text-[#A9B5A6]',
};

function formatDate(value: string): string {
  const parsed = new Date(value.slice(0, 10) + 'T00:00:00');
  return Number.isNaN(parsed.getTime())
    ? 'Date unavailable'
    : new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' }).format(parsed);
}

function formatCountdown(days: number): string {
  if (days < 0) return Math.abs(days) + ' day' + (Math.abs(days) === 1 ? '' : 's') + ' overdue';
  if (days === 0) return 'Due today';
  return days + ' day' + (days === 1 ? '' : 's') + ' left';
}

function downloadFile(name: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Metric({ label, value, detail, icon: Icon }: { label: string; value: string | number; detail: string; icon: React.ElementType }) {
  return (
    <article className="rounded-xl border border-[#DDE3D8] bg-white p-4 shadow-sm dark:border-[#29362E] dark:bg-[#141B17]">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold text-[#5E6B5B] dark:text-[#A9B5A6]">{label}</p>
        <Icon className="h-4 w-4 text-[#779B4C] dark:text-[#C5F36A]" />
      </div>
      <p className="mt-3 font-display text-3xl font-bold text-[#101713] dark:text-[#F7F7F0]">{value}</p>
      <p className="mt-1 text-[11px] leading-4 text-[#7A8677] dark:text-[#8C9A88]">{detail}</p>
    </article>
  );
}

function RiskCard({ item, index }: { item: DeadlineInsight; index: number }) {
  return (
    <article className="rounded-xl border border-[#DDE3D8] bg-white p-4 dark:border-[#29362E] dark:bg-[#141B17]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F1F5ED] font-mono text-xs font-bold text-[#526A3C] dark:bg-[#1F2C20] dark:text-[#C5F36A]">{String(index + 1).padStart(2, '0')}</span>
          <div className="min-w-0">
            <h3 className="truncate text-sm font-bold text-[#172019] dark:text-[#F7F7F0]">{item.application.customTitle}</h3>
            <p className="mt-0.5 truncate text-xs text-[#697666] dark:text-[#A9B5A6]">{item.application.organization}</p>
          </div>
        </div>
        <span className={'rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ' + riskStyles[item.risk]}>{item.risk} · {item.riskScore}/100</span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div><p className="text-[10px] uppercase tracking-wide text-[#7A8677] dark:text-[#8C9A88]">Deadline</p><p className="mt-1 text-xs font-semibold text-[#263326] dark:text-[#E4EBE0]">{formatDate(item.application.deadline)}</p></div>
        <div><p className="text-[10px] uppercase tracking-wide text-[#7A8677] dark:text-[#8C9A88]">Countdown</p><p className="mt-1 text-xs font-semibold text-[#263326] dark:text-[#E4EBE0]">{formatCountdown(item.daysRemaining)}</p></div>
        <div><p className="text-[10px] uppercase tracking-wide text-[#7A8677] dark:text-[#8C9A88]">Readiness</p><p className="mt-1 text-xs font-semibold text-[#263326] dark:text-[#E4EBE0]">{item.readinessPercent === null ? 'Not assessed' : item.readinessPercent + '%'}</p></div>
        <div><p className="text-[10px] uppercase tracking-wide text-[#7A8677] dark:text-[#8C9A88]">Priority</p><p className="mt-1 text-xs font-semibold capitalize text-[#263326] dark:text-[#E4EBE0]">{item.application.priority}</p></div>
      </div>
      {item.readinessPercent !== null && (
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#E9EDE6] dark:bg-[#26312A]"><div className="h-full rounded-full bg-[#86AE4E]" style={{ width: item.readinessPercent + '%' }} /></div>
      )}
      <div className="mt-3 flex items-start gap-2 rounded-lg bg-[#F6F8F3] p-3 dark:bg-[#1B241D]">
        <Target className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#779B4C] dark:text-[#C5F36A]" />
        <p className="text-xs leading-5 text-[#53614F] dark:text-[#C1CEBC]">{item.nextAction}</p>
      </div>
    </article>
  );
}

export function DeadlineCommandCenter({ navigate }: { navigate: (path: string) => void }) {
  const { addToast } = useAuth();
  const [items, setItems] = useState<ApplicationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [filter, setFilter] = useState<'all' | 'urgent' | 'incomplete'>('all');

  const load = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await apiRequest<{ items: ApplicationItem[] }>('/api/applications');
      setItems(data.items);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not load the application portfolio.';
      setLoadError(message);
      addToast({ type: 'error', title: message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const intelligence = useMemo(() => buildDeadlineIntelligence(items), [items]);
  const filtered = intelligence.insights.filter((item) => {
    if (filter === 'urgent') return item.daysRemaining <= 7;
    if (filter === 'incomplete') return item.readinessPercent !== null && item.readinessPercent < 100;
    return true;
  });
  const maxDaily = Math.max(1, ...intelligence.nextSevenDays.map((item) => item.count));

  const exportCsv = () => {
    downloadFile('proofpath-deadline-plan.csv', buildDeadlineCsv(intelligence.insights), 'text/csv;charset=utf-8');
    addToast({ type: 'success', title: 'Deadline plan exported as CSV' });
  };

  const exportCalendar = () => {
    downloadFile('proofpath-deadlines.ics', buildDeadlineCalendar(intelligence.insights), 'text/calendar;charset=utf-8');
    addToast({ type: 'success', title: 'Calendar file exported' });
  };

  return (
    <div className="pp-depth-page mx-auto w-full max-w-7xl space-y-7 px-4 py-8 sm:px-6 lg:px-8">
      <section className="overflow-hidden rounded-2xl border border-[#29372D] bg-[#101713] text-[#F7F7F0] shadow-xl">
        <div className="grid gap-7 p-6 sm:p-8 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#53643E] bg-[#1B2A1C] px-3 py-1 text-[10px] font-bold tracking-wide text-[#C5F36A]"><Activity className="h-3.5 w-3.5" /> PERSONAL APPLICATION INTELLIGENCE</div>
            <p className="mt-5 font-mono text-[10px] font-bold tracking-[0.18em] text-[#A6C67D]">DEADLINE RADAR · RULE-BASED PRIORITIZATION</p>
            <h1 className="mt-2 max-w-2xl font-display text-3xl font-bold tracking-tight sm:text-4xl">Know what needs attention next.</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#C4CEC0]">A live view of your active applications, overlapping deadlines, unfinished preparation and the next practical action. Every risk score is calculated from visible rules, not an AI guess.</p>
          </div>
          <div className="rounded-xl border border-[#354638] bg-[#17211A] p-4">
            <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-[#A6C67D]">PORTFOLIO SNAPSHOT</p>
            <p className="mt-2 text-sm font-semibold">{items.length} tracked application{items.length === 1 ? '' : 's'}</p>
            <p className="mt-1 text-xs leading-5 text-[#A9B5A6]">Only Researching and Preparing applications with valid deadlines enter the risk ranking. Submitted and completed items stay out of the urgent queue.</p>
            <button type="button" onClick={() => navigate('/dashboard/applications')} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#C5F36A] px-3 py-2 text-xs font-bold text-[#101713] hover:bg-[#B5E458]">Manage applications <ArrowRight className="h-3.5 w-3.5" /></button>
          </div>
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Active applications" value={intelligence.insights.length} detail="Researching or preparing" icon={Target} />
        <Metric label="Due in 7 days" value={intelligence.dueWithinSevenDays} detail="Upcoming application deadlines" icon={CalendarClock} />
        <Metric label="Overdue / critical" value={intelligence.overdue + ' / ' + intelligence.critical} detail="Past deadline / within 48 hours" icon={AlertTriangle} />
        <Metric label="Documents ready" value={intelligence.readyDocuments + '/' + intelligence.totalDocuments} detail="Across all tracked applications" icon={ShieldCheck} />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="rounded-2xl border border-[#DDE3D8] bg-white p-5 dark:border-[#29362E] dark:bg-[#141B17]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><p className="font-mono text-[10px] font-bold tracking-[0.16em] text-[#668A38] dark:text-[#C5F36A]">NEXT 7 DAYS</p><h2 className="mt-1 font-display text-lg font-bold text-[#101713] dark:text-[#F7F7F0]">Deadline workload</h2></div>
            <span className="rounded-full border border-[#DDE3D8] px-2.5 py-1 text-[10px] font-semibold text-[#5E6B5B] dark:border-[#344339] dark:text-[#A9B5A6]">Upcoming only</span>
          </div>
          <div className="mt-6 grid grid-cols-7 gap-2">
            {intelligence.nextSevenDays.map((day) => (
              <div key={day.date} className="flex flex-col items-center gap-2">
                <span className="text-[10px] font-medium text-[#758171] dark:text-[#A9B5A6]">{new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(new Date(day.date + 'T00:00:00'))}</span>
                <div className="flex h-24 w-full items-end justify-center rounded-lg bg-[#F2F5EF] p-1.5 dark:bg-[#1B241D]">
                  <div className="w-full rounded-md bg-[#88AC55] transition-all" style={{ height: (day.count === 0 ? 4 : Math.max(12, (day.count / maxDaily) * 100)) + '%' }} />
                </div>
                <span className="font-mono text-xs font-bold text-[#172019] dark:text-[#F7F7F0]">{day.count}</span>
                <span className="text-[9px] text-[#758171] dark:text-[#8C9A88]">{Number(day.date.slice(8, 10))}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[11px] leading-5 text-[#758171] dark:text-[#8C9A88]">Each bar counts active applications due on that date. The planner uses the deadline date saved in your application record.</p>
        </section>

        <section className="rounded-2xl border border-[#DDE3D8] bg-white p-5 dark:border-[#29362E] dark:bg-[#141B17]">
          <div className="flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-[#A66F26]" /><h2 className="font-display text-lg font-bold text-[#101713] dark:text-[#F7F7F0]">Deadline collision alerts</h2></div>
          <p className="mt-1 text-xs leading-5 text-[#697666] dark:text-[#A9B5A6]">Active applications whose deadlines fall on the same day or within two days of each other.</p>
          <div className="mt-4 space-y-3">
            {intelligence.conflicts.length === 0 ? (
              <div className="rounded-xl bg-[#F4F7F1] p-4 dark:bg-[#1B241D]"><CheckCircle2 className="h-5 w-5 text-[#6F9A43]" /><p className="mt-2 text-xs font-semibold text-[#315D36] dark:text-[#BFE09E]">No deadline clusters detected</p><p className="mt-1 text-[11px] text-[#697666] dark:text-[#A9B5A6]">The active applications currently have enough spacing between deadlines.</p></div>
            ) : intelligence.conflicts.slice(0, 4).map((pair) => (
              <div key={pair.left.application.id + '-' + pair.right.application.id} className="rounded-xl border border-[#E9D9A7] bg-[#FAF7E9] p-3 dark:border-[#675A32] dark:bg-[#292617]">
                <p className="text-[10px] font-bold uppercase tracking-wide text-[#786018] dark:text-[#E8D48B]">{pair.label}</p>
                <p className="mt-2 text-xs font-semibold text-[#352D17] dark:text-[#F7F0D9]">{pair.left.application.customTitle}</p>
                <p className="my-1 text-[10px] text-[#7A6A42] dark:text-[#C9BA8C]">and</p>
                <p className="text-xs font-semibold text-[#352D17] dark:text-[#F7F0D9]">{pair.right.application.customTitle}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="font-mono text-[10px] font-bold tracking-[0.16em] text-[#668A38] dark:text-[#C5F36A]">PRIORITIZED ACTION QUEUE</p><h2 className="mt-1 font-display text-xl font-bold text-[#101713] dark:text-[#F7F7F0]">Applications that need attention</h2><p className="mt-1 text-xs text-[#697666] dark:text-[#A9B5A6]">Risk score is a transparent scheduling aid, not an acceptance probability.</p></div>
          <div className="flex flex-wrap gap-2">
            <select aria-label="Filter applications" value={filter} onChange={(event) => setFilter(event.target.value as typeof filter)} className="rounded-lg border border-[#DDE3D8] bg-white px-3 py-2 text-xs font-semibold text-[#344235] dark:border-[#344339] dark:bg-[#141B17] dark:text-[#D9E2D6]">
              <option value="all">All active</option><option value="urgent">Due within 7 days</option><option value="incomplete">Incomplete preparation</option>
            </select>
            <button type="button" onClick={() => void load()} disabled={loading} className="inline-flex items-center gap-2 rounded-lg border border-[#DDE3D8] px-3 py-2 text-xs font-semibold text-[#344235] hover:bg-[#F7F9F4] disabled:opacity-50 dark:border-[#344339] dark:text-[#D9E2D6] dark:hover:bg-[#1D2520]"><RefreshCw className={'h-3.5 w-3.5 ' + (loading ? 'animate-spin' : '')} /> Refresh</button>
            <button type="button" onClick={exportCsv} disabled={!intelligence.insights.length} className="inline-flex items-center gap-2 rounded-lg bg-[#101713] px-3 py-2 text-xs font-bold text-[#C5F36A] hover:bg-[#1D2520] disabled:opacity-50 dark:bg-[#C5F36A] dark:text-[#101713]"><FileDown className="h-3.5 w-3.5" /> CSV</button>
            <button type="button" onClick={exportCalendar} disabled={!intelligence.insights.length} className="inline-flex items-center gap-2 rounded-lg border border-[#DDE3D8] px-3 py-2 text-xs font-semibold text-[#344235] hover:bg-[#F7F9F4] disabled:opacity-50 dark:border-[#344339] dark:text-[#D9E2D6] dark:hover:bg-[#1D2520]"><CalendarDays className="h-3.5 w-3.5" /> Calendar</button>
          </div>
        </div>

        {loading ? (
          <div className="rounded-xl border border-[#DDE3D8] bg-white p-8 text-center text-xs text-[#697666] dark:border-[#29362E] dark:bg-[#141B17] dark:text-[#A9B5A6]"><RefreshCw className="mx-auto h-5 w-5 animate-spin" /><p className="mt-2">Loading application intelligence…</p></div>
        ) : loadError ? (
          <div className="rounded-xl border border-[#E7C99C] bg-[#FBF3E5] p-5 text-sm text-[#8B5A17] dark:border-[#67502C] dark:bg-[#2B2418]">{loadError}<p className="mt-2 text-xs">Sign in and confirm that at least one application exists in your application tracker.</p></div>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-[#DDE3D8] bg-white p-8 text-center dark:border-[#29362E] dark:bg-[#141B17]">
            <Sparkles className="mx-auto h-6 w-6 text-[#779B4C] dark:text-[#C5F36A]" />
            <h3 className="mt-3 text-sm font-bold text-[#172019] dark:text-[#F7F7F0]">No applications in this view</h3>
            <p className="mt-1 text-xs text-[#697666] dark:text-[#A9B5A6]">Add a Researching or Preparing application with a valid deadline to activate the intelligence planner.</p>
            <button type="button" onClick={() => navigate('/dashboard/applications')} className="mt-4 rounded-lg bg-[#101713] px-4 py-2.5 text-xs font-bold text-[#C5F36A] dark:bg-[#C5F36A] dark:text-[#101713]">Open application tracker</button>
          </div>
        ) : (
          <div className="grid gap-3 lg:grid-cols-2">{filtered.map((item, index) => <RiskCard key={item.application.id} item={item} index={index} />)}</div>
        )}
      </section>

      <section className="flex flex-col gap-3 rounded-xl border border-[#DDE3D8] bg-[#F7F9F4] p-4 dark:border-[#29362E] dark:bg-[#141B17] sm:flex-row sm:items-start">
        <Clock3 className="mt-0.5 h-5 w-5 shrink-0 text-[#779B4C] dark:text-[#C5F36A]" />
        <div><p className="text-xs font-bold text-[#344235] dark:text-[#E4EBE0]">How the risk score works</p><p className="mt-1 text-xs leading-5 text-[#697666] dark:text-[#A9B5A6]">The score combines time remaining, saved priority and incomplete preparation. Overdue deadlines receive the highest urgency. Missing checklist/document counts increase attention priority. It does not evaluate scholarship competitiveness, admission likelihood or official deadline changes; verify dates with the provider.</p></div>
      </section>
    </div>
  );
}
