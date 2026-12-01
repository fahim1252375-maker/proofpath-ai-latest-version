import React, { useEffect, useState } from 'react';
import {
  Activity,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  CircleHelp,
  Database,
  FileCheck2,
  GitBranch,
  Info,
  LockKeyhole,
  Network,
  ShieldCheck,
  Sparkles,
  Workflow,
  XCircle,
} from 'lucide-react';

interface HealthResponse {
  status?: string;
  database?: string;
  schemaVersion?: number;
  aiEnabled?: boolean;
  demoMode?: boolean;
  timestamp?: string;
}

interface PublicStats {
  verifiedOpportunities?: number;
  totalOpportunities?: number;
  verificationReports?: number;
  countriesCovered?: number;
  communityReports?: number;
}

const sections = [
  { id: 'architecture', label: 'Architecture' },
  { id: 'data-lifecycle', label: 'Data lifecycle' },
  { id: 'intelligence', label: 'Intelligence' },
  { id: 'trust', label: 'Trust & privacy' },
  { id: 'provenance', label: 'Build provenance' },
  { id: 'limits', label: 'Current gaps' },
];

function SectionHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="max-w-3xl">
      <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#668A38] dark:text-[#C5F36A]">{eyebrow}</p>
      <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#101713] dark:text-[#F7F7F0] sm:text-3xl">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-[#5E6B5B] dark:text-[#A9B5A6]">{description}</p>
    </div>
  );
}

function StatusLabel({ kind, children }: { kind: 'live' | 'conditional' | 'gap'; children: React.ReactNode }) {
  const className = kind === 'live'
    ? 'border-[#B9D7A4] bg-[#EFF6E9] text-[#315D36] dark:border-[#3B5B3D] dark:bg-[#19291D] dark:text-[#BFE09E]'
    : kind === 'conditional'
      ? 'border-[#E7D49C] bg-[#FBF6E7] text-[#795C17] dark:border-[#67562F] dark:bg-[#2B2618] dark:text-[#F1D58A]'
      : 'border-[#D8DED5] bg-[#F2F4F0] text-[#586456] dark:border-[#344139] dark:bg-[#202922] dark:text-[#B5C0B2]';
  return <span className={'inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ' + className}>{children}</span>;
}

function RuntimeHealth() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [stats, setStats] = useState<PublicStats | null>(null);
  const [error, setError] = useState('');
  const [checkedAt, setCheckedAt] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [healthResponse, statsResponse] = await Promise.all([
          fetch('/api/health', { headers: { Accept: 'application/json' } }),
          fetch('/api/public/stats', { headers: { Accept: 'application/json' } }),
        ]);
        if (!healthResponse.ok) throw new Error('Health endpoint returned HTTP ' + healthResponse.status);
        const healthData = await healthResponse.json() as HealthResponse;
        const statsData = statsResponse.ok ? await statsResponse.json() as PublicStats : null;
        if (!active) return;
        setHealth(healthData);
        setStats(statsData);
        setError('');
        setCheckedAt(new Date().toLocaleTimeString());
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Runtime status is unavailable.');
      }
    };
    load();
    return () => { active = false; };
  }, []);

  const metrics = [
    { label: 'Published opportunities', value: stats ? String(stats.totalOpportunities ?? 0) : '—' },
    { label: 'Verified records', value: stats ? String(stats.verifiedOpportunities ?? 0) : '—' },
    { label: 'Anonymous reports', value: stats ? String(stats.verificationReports ?? 0) : '—' },
    { label: 'Schema version', value: health?.schemaVersion === undefined ? '—' : String(health.schemaVersion) },
  ];

  return (
    <section className="rounded-2xl border border-[#29372D] bg-[#101713] p-5 text-[#F7F7F0] shadow-xl sm:p-6" aria-live="polite">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#C5F36A]">LIVE RUNTIME INSPECTION</p>
          <h2 className="mt-1 font-display text-xl font-bold">System status</h2>
          <p className="mt-1 text-xs text-[#A9B5A6]">Read-only health and aggregate public counters from this deployment.</p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-[#435542] bg-[#1A291D] px-3 py-1.5 text-[11px] font-semibold text-[#C5F36A]">
          <span className={'h-2 w-2 rounded-full ' + (health?.status === 'ok' ? 'bg-[#9BCF63]' : 'bg-[#D1A441]')} />
          {health?.status === 'ok' ? 'API responding' : error ? 'Unavailable' : 'Checking'}
        </span>
      </div>

      {error && <p className="mt-4 rounded-lg border border-[#73423D] bg-[#2A1C1A] px-3 py-2 text-xs text-[#F2B7B1]">{error}</p>}

      <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {metrics.map((metric) => (
          <div key={metric.label} className="rounded-xl border border-[#344339] bg-[#17211A] p-3">
            <p className="font-display text-2xl font-bold text-[#C5F36A]">{metric.value}</p>
            <p className="mt-1 text-[10px] leading-4 text-[#A9B5A6]">{metric.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <span className="rounded-lg border border-[#344339] px-3 py-2 text-[11px] text-[#C4CEC0]">Database: {health?.database || 'unknown'}</span>
        <span className="rounded-lg border border-[#344339] px-3 py-2 text-[11px] text-[#C4CEC0]">Demo mode: {health?.demoMode === undefined ? 'unknown' : health.demoMode ? 'read-only' : 'off'}</span>
        <span className="rounded-lg border border-[#344339] px-3 py-2 text-[11px] text-[#C4CEC0]">Gemini ready: {health?.aiEnabled === undefined ? 'unknown' : health.aiEnabled ? 'yes' : 'no'}</span>
        {checkedAt && <span className="rounded-lg border border-[#344339] px-3 py-2 text-[11px] text-[#A9B5A6]">Checked: {checkedAt}</span>}
      </div>
      <p className="mt-3 flex items-start gap-2 text-[10px] leading-5 text-[#92A08E]"><Info className="mt-0.5 h-3.5 w-3.5 shrink-0" /> A successful health response confirms that the API and database check responded at this moment. It does not prove persistent storage, backup readiness, or complete production security.</p>
    </section>
  );
}

export function DocsPage({ navigate }: { navigate: (path: string) => void }) {
  return (
    <div className="pp-depth-page mx-auto w-full max-w-7xl space-y-12 px-4 py-10 sm:px-6 lg:px-8">
      <section className="overflow-hidden rounded-2xl border border-[#29372D] bg-[#101713] text-[#F7F7F0] shadow-xl">
        <div className="grid gap-8 p-6 sm:p-9 lg:grid-cols-[1.3fr_0.7fr] lg:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#53643E] bg-[#1B2A1C] px-3 py-1 text-[11px] font-semibold tracking-wide text-[#C5F36A]"><BookOpen className="h-3.5 w-3.5" /> TECHNICAL WHITEPAPER · LIVE DOCS</div>
            <p className="mt-5 font-mono text-[11px] font-semibold tracking-[0.18em] text-[#A6C67D]">PROOFPATH AI 4.0 · SYSTEM OVERVIEW</p>
            <h1 className="mt-2 max-w-3xl font-display text-3xl font-bold tracking-tight sm:text-5xl">A clearer path from opportunity claims to informed decisions.</h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-[#C4CEC0]">An engineering overview of ProofPath AI’s architecture, data lifecycle, deterministic eligibility logic, optional AI providers, and trust boundaries. Implemented capabilities and current gaps are shown separately.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" onClick={() => navigate('/fit-lab')} className="inline-flex items-center gap-2 rounded-lg bg-[#C5F36A] px-4 py-3 text-sm font-bold text-[#101713] hover:bg-[#B5E458]">Try the Fit Lab <ArrowRight className="h-4 w-4" /></button>
              <a href="https://github.com/fahim1252375-maker/proofpath-ai-latest-version" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-[#52604E] px-4 py-3 text-sm font-semibold text-[#F7F7F0] hover:bg-[#1C2820]">Inspect source code <GitBranch className="h-4 w-4" /></a>
            </div>
          </div>
          <div className="rounded-xl border border-[#354638] bg-[#17211A] p-5">
            <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#A6C67D]">PRODUCT PRINCIPLE</p>
            <p className="mt-3 font-display text-2xl font-semibold leading-snug">Unknown is a valid result. Evidence is not decoration.</p>
            <p className="mt-3 text-xs leading-5 text-[#B7C3B4]">ProofPath preserves missing information and review limits instead of turning a weak signal into a confident verification claim.</p>
          </div>
        </div>
      </section>

      <RuntimeHealth />

      <nav aria-label="Documentation sections" className="flex flex-wrap gap-2">
        {sections.map((section) => <a key={section.id} href={'#' + section.id} className="rounded-full border border-[#DDE3D8] bg-white px-3 py-2 text-xs font-semibold text-[#4D5A4B] hover:border-[#9AB976] hover:text-[#315D36] dark:border-[#344339] dark:bg-[#141B17] dark:text-[#C5CEC2] dark:hover:text-[#C5F36A]">{section.label}</a>)}
      </nav>

      <section id="architecture" className="scroll-mt-24 space-y-6">
        <SectionHeading eyebrow="01 / SYSTEM ARCHITECTURE" title="A modular full-stack application" description="The current application uses a same-origin React frontend and Express API. SQLite is the primary data store; no external vector database or separate RAG service is connected." />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { title: 'Frontend', value: 'React 19 + TypeScript', detail: 'Vite, Tailwind CSS v4, Lucide, client-side PDF generation.', icon: Sparkles },
            { title: 'Application API', value: 'Node.js + Express', detail: 'Zod validation, session middleware, role-protected API routes.', icon: Workflow },
            { title: 'Data store', value: 'SQLite', detail: 'better-sqlite3, WAL mode, foreign keys, additive migrations.', icon: Database },
            { title: 'Quality gates', value: 'GitHub Actions', detail: 'Dependency audit, TypeScript checks, Vitest suite, production build.', icon: GitBranch },
          ].map((item) => {
            const Icon = item.icon;
            return <article key={item.title} className="rounded-xl border border-[#DDE3D8] bg-white p-5 dark:border-[#29362E] dark:bg-[#141B17]"><Icon className="h-5 w-5 text-[#668A38] dark:text-[#C5F36A]" /><p className="mt-4 text-[10px] font-bold uppercase tracking-[0.15em] text-[#6B7768] dark:text-[#A9B5A6]">{item.title}</p><h3 className="mt-1 font-display text-lg font-bold text-[#101713] dark:text-[#F7F7F0]">{item.value}</h3><p className="mt-2 text-xs leading-5 text-[#5E6B5B] dark:text-[#A9B5A6]">{item.detail}</p></article>;
          })}
        </div>
        <div className="rounded-2xl border border-[#DDE3D8] bg-white p-5 dark:border-[#29362E] dark:bg-[#141B17] sm:p-6">
          <div className="flex items-center gap-2"><Network className="h-5 w-5 text-[#668A38] dark:text-[#C5F36A]" /><h3 className="font-display text-lg font-bold text-[#101713] dark:text-[#F7F7F0]">Request and decision flow</h3></div>
          <div className="mt-5 grid gap-3 md:grid-cols-5">
            {[
              ['01', 'Inputs', 'Student URL/text, profile, application data; reviewer-created opportunity drafts.'],
              ['02', 'Guarded API', 'Zod validation, authentication, SSRF and upload boundaries.'],
              ['03', 'SQLite', 'Profiles, records, reports, applications, snapshots and audit history.'],
              ['04', 'Rule engines', 'Eligibility, readiness metrics, deadline checks and trust signals.'],
              ['05', 'Human decisions', 'Review queue, publication gate, user action plan and report history.'],
            ].map((step, index) => <div key={step[0]} className="relative rounded-xl border border-[#E3E8DF] bg-[#F7F9F4] p-4 dark:border-[#344139] dark:bg-[#1B241D]"><p className="font-mono text-[10px] font-bold text-[#759B47]">{step[0]}</p><h4 className="mt-2 text-sm font-bold text-[#172019] dark:text-[#F7F7F0]">{step[1]}</h4><p className="mt-2 text-[11px] leading-5 text-[#5E6B5B] dark:text-[#A9B5A6]">{step[2]}</p>{index < 4 && <ArrowRight className="absolute -right-3 top-1/2 z-10 hidden h-5 w-5 -translate-y-1/2 text-[#8AA66D] md:block" />}</div>)}
          </div>
        </div>
      </section>

      <section id="data-lifecycle" className="scroll-mt-24 space-y-6">
        <SectionHeading eyebrow="02 / DATA LIFECYCLE" title="Trace what enters, what is stored, and what is not inferred" description="Data processing is intentionally bounded. File validation is not document extraction, and URL reachability is not independent claim verification." />
        <div className="grid gap-4 lg:grid-cols-2">
          <article className="rounded-xl border border-[#DDE3D8] bg-white p-5 dark:border-[#29362E] dark:bg-[#141B17]">
            <div className="flex items-center gap-2"><FileCheck2 className="h-5 w-5 text-[#668A38] dark:text-[#C5F36A]" /><h3 className="font-display text-base font-bold text-[#101713] dark:text-[#F7F7F0]">Acquisition and processing</h3></div>
            <ul className="mt-4 space-y-3">
              {[
                ['URL submissions', 'Resolve and validate destination addresses, pin the selected IP, re-check redirects, then fetch a bounded page snippet.'],
                ['Text submissions', 'Inspect submitted announcement text for basic risk cues; no independent source comparison is performed.'],
                ['File uploads', 'Allowlisted MIME and magic-byte checks, up to 10 MB. PDF/DOCX extraction and OCR are not implemented.'],
                ['Opportunity records', 'Authorized staff create unpublished drafts; a separate human review and publication gate is required.'],
              ].map((row) => <li key={row[0]} className="border-b border-[#E8ECE5] pb-3 last:border-0 last:pb-0 dark:border-[#26312A]"><p className="text-xs font-bold text-[#243125] dark:text-[#DDE6D9]">{row[0]}</p><p className="mt-1 text-xs leading-5 text-[#5E6B5B] dark:text-[#A9B5A6]">{row[1]}</p></li>)}
            </ul>
          </article>
          <article className="rounded-xl border border-[#DDE3D8] bg-white p-5 dark:border-[#29362E] dark:bg-[#141B17]">
            <div className="flex items-center gap-2"><Database className="h-5 w-5 text-[#668A38] dark:text-[#C5F36A]" /><h3 className="font-display text-base font-bold text-[#101713] dark:text-[#F7F7F0]">Storage and lifecycle records</h3></div>
            <ul className="mt-4 space-y-3">
              {[
                ['Identity and preferences', 'Users, HTTP-only sessions, student profiles, notification preferences and consent settings.'],
                ['Opportunity and evidence', 'Opportunity rows, verification reports, evidence records, saved lists and reviewer audit logs.'],
                ['Application progress', 'Applications, document metadata, checklist progress and in-app notification records.'],
                ['Monitoring history', 'Page snapshots, content hashes, change events and monitoring run summaries.'],
              ].map((row) => <li key={row[0]} className="border-b border-[#E8ECE5] pb-3 last:border-0 last:pb-0 dark:border-[#26312A]"><p className="text-xs font-bold text-[#243125] dark:text-[#DDE6D9]">{row[0]}</p><p className="mt-1 text-xs leading-5 text-[#5E6B5B] dark:text-[#A9B5A6]">{row[1]}</p></li>)}
            </ul>
          </article>
        </div>
        <div className="rounded-xl border border-[#E7D49C] bg-[#FBF6E7] p-4 dark:border-[#67562F] dark:bg-[#2B2618]">
          <p className="flex items-center gap-2 text-xs font-bold text-[#795C17] dark:text-[#F1D58A]"><Info className="h-4 w-4" /> Hosting and persistence boundary</p>
          <p className="mt-2 text-xs leading-5 text-[#725F2C] dark:text-[#D9C995]">A configured absolute SQLite path does not prove durable storage. The current free demo filesystem may reset after restart or redeployment; it is a disposable preview, not an approved store for real student records. Review the deployment and backup/restore procedure before production use.</p>
        </div>
      </section>

      <section id="intelligence" className="scroll-mt-24 space-y-6">
        <SectionHeading eyebrow="03 / INTELLIGENCE LAYER" title="Explainable rules first, optional generation second" description="ProofPath separates deterministic checks from model-generated language. A model response does not override eligibility rules or turn unverified records into verified opportunities." />
        <div className="grid gap-3 md:grid-cols-2">
          <article className="rounded-xl border border-[#B9D7A4] bg-[#F5F9F1] p-5 dark:border-[#3B5B3D] dark:bg-[#19251B]">
            <StatusLabel kind="live">Implemented</StatusLabel>
            <h3 className="mt-3 font-display text-lg font-bold text-[#172019] dark:text-[#F7F7F0]">Deterministic eligibility and readiness</h3>
            <p className="mt-2 text-xs leading-5 text-[#53614F] dark:text-[#C1CEBC]">Explicit rules evaluate nationality, education level, normalized GPA, age, language requirement, deadline and funding preference. Missing inputs remain missing. Readiness formulas expose their inputs and confidence; they are not admission probabilities.</p>
          </article>
          <article className="rounded-xl border border-[#B9D7A4] bg-[#F5F9F1] p-5 dark:border-[#3B5B3D] dark:bg-[#19251B]">
            <StatusLabel kind="live">Implemented</StatusLabel>
            <h3 className="mt-3 font-display text-lg font-bold text-[#172019] dark:text-[#F7F7F0]">Guided JARVIS advisor</h3>
            <p className="mt-2 text-xs leading-5 text-[#53614F] dark:text-[#C1CEBC]">The built-in Guided Mode uses application logic and saved, authorized records to prepare bilingual next steps. It is deterministic and does not require an external model.</p>
          </article>
          <article className="rounded-xl border border-[#E7D49C] bg-[#FBF6E7] p-5 dark:border-[#67562F] dark:bg-[#2B2618]">
            <StatusLabel kind="conditional">Conditional / local</StatusLabel>
            <h3 className="mt-3 font-display text-lg font-bold text-[#302711] dark:text-[#F7F7F0]">Ollama and OpenJarvis</h3>
            <p className="mt-2 text-xs leading-5 text-[#725F2C] dark:text-[#D9C995]">Provider adapters are present for loopback-only services running on the same machine as the backend. A hosted website cannot connect to a student's personal laptop. They require an operator-configured local runtime and model.</p>
          </article>
          <article className="rounded-xl border border-[#E7D49C] bg-[#FBF6E7] p-5 dark:border-[#67562F] dark:bg-[#2B2618]">
            <StatusLabel kind="conditional">Off by default</StatusLabel>
            <h3 className="mt-3 font-display text-lg font-bold text-[#302711] dark:text-[#F7F7F0]">Gemini advisor path</h3>
            <p className="mt-2 text-xs leading-5 text-[#725F2C] dark:text-[#D9C995]">Requires server-side audience/tier approval, a positive global quota, an API key and individual consent. The path sends only the redacted/truncated current message; no RAG, web grounding, or file upload is configured.</p>
          </article>
        </div>
        <div className="rounded-xl border border-[#DDE3D8] bg-white p-5 dark:border-[#29362E] dark:bg-[#141B17]">
          <div className="flex items-center justify-between gap-3">
            <div><p className="font-mono text-[10px] font-bold tracking-[0.16em] text-[#668A38] dark:text-[#C5F36A]">DEMO INTERACTION</p><h3 className="mt-1 font-display text-lg font-bold text-[#101713] dark:text-[#F7F7F0]">Opportunity Fit Lab</h3></div>
            <button type="button" onClick={() => navigate('/fit-lab')} className="inline-flex items-center gap-2 rounded-lg bg-[#101713] px-3 py-2 text-xs font-bold text-[#C5F36A] hover:bg-[#1D2520] dark:bg-[#C5F36A] dark:text-[#101713]">Open lab <ArrowRight className="h-3.5 w-3.5" /></button>
          </div>
          <p className="mt-2 max-w-3xl text-xs leading-5 text-[#5E6B5B] dark:text-[#A9B5A6]">A browser-only case study demonstrates rule-by-rule matching, GPA normalization, missing-input handling and transparent next steps. It uses a fictional example, not a real scholarship listing, and does not upload or save the profile.</p>
        </div>
      </section>

      <section id="trust" className="scroll-mt-24 space-y-6">
        <SectionHeading eyebrow="04 / TRUST, SECURITY & PRIVACY" title="Controls around the data boundaries" description="The code includes application-level protections, but automated tests are not a substitute for independent penetration testing, a production threat model, or an operational review." />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {([
            ['Password security', 'Node.js scrypt password hashing and random session tokens.', LockKeyhole],
            ['Session protection', 'HTTP-only cookies, SameSite policy and CSRF checks on authenticated writes.', ShieldCheck],
            ['Role controls', 'Admin/moderator authorization is enforced in server routes; sensitive actions are audited.', CheckCircle2],
            ['Network boundary', 'DNS resolution checks, restricted IP rejection, pinned requests and redirect re-validation.', Network],
            ['Upload boundary', 'MIME allowlist, file magic-byte checks and a 10 MB cap; no content extraction claim.', FileCheck2],
            ['AI governance', 'External inference gates, consent checks, quotas, limited prompt input and default-off Gemini.', Sparkles],
          ] as const).map(([title, detail, Icon]) => (
            <article key={title} className="rounded-xl border border-[#DDE3D8] bg-white p-4 dark:border-[#29362E] dark:bg-[#141B17]">
              <Icon className="h-5 w-5 text-[#668A38] dark:text-[#C5F36A]" />
              <h3 className="mt-3 text-sm font-bold text-[#172019] dark:text-[#F7F7F0]">{title}</h3>
              <p className="mt-1 text-xs leading-5 text-[#5E6B5B] dark:text-[#A9B5A6]">{detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="provenance" className="scroll-mt-24 space-y-6">
        <SectionHeading eyebrow="05 / BUILD PROVENANCE" title="Reproducible checks and source-backed records" description="The repository includes a repeatable CI workflow and technical notes that distinguish current implementation from planned work." />
        <div className="overflow-hidden rounded-2xl border border-[#DDE3D8] bg-white dark:border-[#29362E] dark:bg-[#141B17]">
          {[
            ['01', 'Checkout', 'Fetch the exact Git commit for the workflow run.'],
            ['02', 'Dependency install', 'npm ci uses the committed package lock.'],
            ['03', 'Dependency audit', 'npm audit --audit-level=high is part of CI.'],
            ['04', 'Type-check', 'tsc --noEmit validates TypeScript types.'],
            ['05', 'Automated tests', 'Vitest runs the application and security regression suites.'],
            ['06', 'Production build', 'Vite produces the optimized frontend bundle.'],
          ].map((step, index) => <div key={step[0]} className="flex items-start gap-4 border-b border-[#E8ECE5] p-4 last:border-0 dark:border-[#26312A]"><span className="font-mono text-xs font-bold text-[#759B47]">{step[0]}</span><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-[#172019] dark:text-[#F7F7F0]">{step[1]}</p><p className="mt-1 text-xs leading-5 text-[#5E6B5B] dark:text-[#A9B5A6]">{step[2]}</p></div>{index === 5 ? <CheckCircle2 className="h-4 w-4 text-[#6F9A43]" /> : <ArrowRight className="h-4 w-4 text-[#8AA66D]" />}</div>)}
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <a href="https://github.com/fahim1252375-maker/proofpath-ai-latest-version/blob/main/docs/DATA_LIFECYCLE.md" target="_blank" rel="noopener noreferrer" className="group rounded-xl border border-[#DDE3D8] bg-white p-4 dark:border-[#29362E] dark:bg-[#141B17]"><p className="text-sm font-bold text-[#172019] dark:text-[#F7F7F0]">Data lifecycle specification <ArrowRight className="ml-1 inline h-3.5 w-3.5 transition-transform group-hover:translate-x-1" /></p><p className="mt-1 text-xs text-[#5E6B5B] dark:text-[#A9B5A6]">Sources, processing, storage, outputs, governance and unimplemented gaps.</p></a>
          <a href="https://github.com/fahim1252375-maker/proofpath-ai-latest-version/blob/main/docs/AI_PROMPT_LIBRARY.md" target="_blank" rel="noopener noreferrer" className="group rounded-xl border border-[#DDE3D8] bg-white p-4 dark:border-[#29362E] dark:bg-[#141B17]"><p className="text-sm font-bold text-[#172019] dark:text-[#F7F7F0]">Runtime prompt library <ArrowRight className="ml-1 inline h-3.5 w-3.5 transition-transform group-hover:translate-x-1" /></p><p className="mt-1 text-xs text-[#5E6B5B] dark:text-[#A9B5A6]">Source-backed advisor instruction, provider gates, and current limits.</p></a>
        </div>
      </section>

      <section id="limits" className="scroll-mt-24 space-y-6">
        <SectionHeading eyebrow="06 / HONEST CAPABILITY REGISTER" title="What is built — and what is not" description="This release does not label planned ideas as shipped features. The following boundaries are important when evaluating the current demo." />
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-[#B9D7A4] bg-[#F5F9F1] p-5 dark:border-[#3B5B3D] dark:bg-[#19251B]">
            <h3 className="flex items-center gap-2 text-sm font-bold text-[#315D36] dark:text-[#C5F36A]"><CheckCircle2 className="h-4 w-4" /> Present in this source</h3>
            <ul className="mt-4 space-y-2 text-xs leading-5 text-[#53614F] dark:text-[#C1CEBC]">
              {['Deterministic eligibility and readiness formulas', 'Application tracker and document checklist metadata', 'Report history, source-link view, timeline and report comparison', 'Saved-opportunity watchlists and page-change signals', 'Human-reviewed opportunity draft and publish gates', 'Role checks, session/CSRF controls and SSRF protections', 'Optional AI provider adapters with default-off/gated configuration'].map((item) => <li key={item} className="flex gap-2"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />{item}</li>)}
            </ul>
          </div>
          <div className="rounded-xl border border-[#D8DED5] bg-[#F3F5F1] p-5 dark:border-[#344139] dark:bg-[#202922]">
            <h3 className="flex items-center gap-2 text-sm font-bold text-[#586456] dark:text-[#D1DCCF]"><CircleHelp className="h-4 w-4" /> Not implemented / not verified</h3>
            <ul className="mt-4 space-y-2 text-xs leading-5 text-[#5E6B5B] dark:text-[#B5C0B2]">
              {['Curated live global scholarship ingestion', 'Independent source retrieval and automated claim corroboration', 'PDF/DOCX extraction or OCR-based document intelligence', 'Vector search, embeddings, RAG, Graph RAG or reranking', 'First-party MCP server or MCP transports', 'Outbound email/push delivery or calendar write sync', 'Durable production database, tested backups and restore rehearsal'].map((item) => <li key={item} className="flex gap-2"><XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />{item}</li>)}
            </ul>
          </div>
        </div>
        <div className="rounded-xl border border-[#DDE3D8] bg-white p-5 dark:border-[#29362E] dark:bg-[#141B17]">
          <div className="flex items-center gap-2"><Activity className="h-5 w-5 text-[#668A38] dark:text-[#C5F36A]" /><h3 className="font-display text-base font-bold text-[#101713] dark:text-[#F7F7F0]">The trust standard</h3></div>
          <p className="mt-2 text-xs leading-5 text-[#5E6B5B] dark:text-[#A9B5A6]">A reachable web page is not proof of legitimacy. A domain signal is not an identity check. A model-generated explanation is not independent evidence. A readiness score is not a probability of acceptance. Users should confirm current terms and deadlines directly with the official provider.</p>
        </div>
      </section>

      <footer className="flex flex-col gap-3 border-t border-[#DDE3D8] pt-6 dark:border-[#29362E] sm:flex-row sm:items-center sm:justify-between">
        <div><p className="text-sm font-bold text-[#172019] dark:text-[#F7F7F0]">ProofPath AI · Technical documentation</p><p className="mt-1 text-xs text-[#6B7768] dark:text-[#A9B5A6]">Documentation reflects the current repository source and should be updated with each release.</p></div>
        <button type="button" onClick={() => navigate('/')} className="inline-flex items-center gap-2 rounded-lg border border-[#DDE3D8] px-4 py-2.5 text-xs font-semibold text-[#344235] hover:bg-[#F7F7F0] dark:border-[#344339] dark:text-[#D9E2D6] dark:hover:bg-[#1D2520]">Return to homepage <ArrowRight className="h-3.5 w-3.5" /></button>
      </footer>
    </div>
  );
}
