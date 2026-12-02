import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Bot,
  CalendarDays,
  CheckCircle2,
  Compass,
  FileCheck2,
  FileText,
  GitCompareArrows,
  GraduationCap,
  Layers3,
  LockKeyhole,
  Radar,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
  UserCheck,
  Workflow,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import type { OpportunityItem, VerificationReport } from '../types';
import { VerificationStatusTag } from '../components/ui/Common';

interface PublicStats {
  verifiedOpportunities: number;
  totalOpportunities: number;
  verificationReports: number;
  countriesCovered: number;
  communityReports: number;
  announcement: {
    headline: string;
    subheadline: string;
    trustBanner: string;
  } | null;
}

type ProductModule = {
  id: string;
  label: string;
  path: string;
  eyebrow: string;
  description: string;
  capability: string;
  nextStep: string;
  icon: React.ComponentType<{ className?: string }>;
};

const PRODUCT_MODULES: ProductModule[] = [
  {
    id: 'command',
    label: 'Command Center',
    path: '/dashboard',
    eyebrow: '01 · YOUR OVERVIEW',
    description: 'Bring your opportunity pipeline, readiness indicators, saved activity, and next actions into one student workspace.',
    capability: 'A personal overview based on the records in your account.',
    nextStep: 'Review your workspace overview',
    icon: Activity,
  },
  {
    id: 'verify',
    label: 'Verify Evidence',
    path: '/verify',
    eyebrow: '02 · REVIEW & TRACE',
    description: 'Submit an opportunity URL or text, inspect reachability and basic risk cues, then keep a structured report of what was and was not checked.',
    capability: 'Current no-cost checks do not independently confirm scholarship claims or extract uploaded file contents.',
    nextStep: 'Open the verification workspace',
    icon: FileCheck2,
  },
  {
    id: 'discover',
    label: 'Discover',
    path: '/opportunities',
    eyebrow: '03 · FIND OPPORTUNITIES',
    description: 'Explore the published catalogue, inspect program requirements, and open the official destination before making a decision.',
    capability: 'Only records published by the ProofPath operations workflow appear in the directory.',
    nextStep: 'Explore published opportunities',
    icon: Search,
  },
  {
    id: 'pathfinder',
    label: 'Pathfinder',
    path: '/find-a-path',
    eyebrow: '04 · MAP YOUR NEXT MOVE',
    description: 'Shape a discovery path around your study stage, academic interests, preferred destinations, and funding goals.',
    capability: 'Pathfinder turns selected preferences into catalogue filters and planning guidance.',
    nextStep: 'Build an opportunity path',
    icon: Compass,
  },
  {
    id: 'compare',
    label: 'Compare',
    path: '/compare',
    eyebrow: '05 · MAKE A CLEAR COMPARISON',
    description: 'Place opportunity records side by side and examine differences in level, funding, deadlines, and eligibility requirements.',
    capability: 'Comparisons use the information stored in each opportunity record.',
    nextStep: 'Compare opportunity records',
    icon: GitCompareArrows,
  },
  {
    id: 'eligibility',
    label: 'Eligibility Matrix',
    path: '/dashboard/eligibility',
    eyebrow: '06 · CHECK THE CRITERIA',
    description: 'Evaluate nationality, education level, GPA, age, English requirements, funding preference, and deadline rules against your profile.',
    capability: 'The result is a deterministic criteria check, not an admissions decision or guarantee.',
    nextStep: 'Review your eligibility profile',
    icon: UserCheck,
  },
  {
    id: 'applications',
    label: 'Applications',
    path: '/dashboard/applications',
    eyebrow: '07 · ORGANISE YOUR PIPELINE',
    description: 'Track application stages, preparation notes, deadlines, and checklist progress in one place.',
    capability: 'Application records and checklist state are saved to your account database.',
    nextStep: 'Open your application tracker',
    icon: Workflow,
  },
  {
    id: 'deadlines',
    label: 'Deadline Intelligence',
    path: '/dashboard/mission-control',
    eyebrow: '08 · STAY AHEAD OF DATES',
    description: 'Bring upcoming application dates and monitored opportunity changes into a focused planning view.',
    capability: 'Monitoring depends on configured source watchlists and scheduled checks; it is not a guarantee that every provider update is detected.',
    nextStep: 'Open deadline mission control',
    icon: CalendarDays,
  },
  {
    id: 'cv',
    label: 'CV Studio',
    path: '/dashboard/cv',
    eyebrow: '09 · PREPARE YOUR PROFILE',
    description: 'Organise CV content and prepare a clean export for scholarship, internship, and academic applications.',
    capability: 'The current CV export is generated in your browser; cloud document storage is not enabled.',
    nextStep: 'Open CV Studio',
    icon: FileText,
  },
  {
    id: 'advisor',
    label: 'AI Advisor',
    path: '/dashboard/assistant',
    eyebrow: '10 · THINK THROUGH YOUR PLAN',
    description: 'Ask structured questions about eligibility gaps, opportunity records, application preparation, and safer next steps in English or বাংলা.',
    capability: 'Guided Mode is available without a paid AI API. Optional local models need to be configured on the backend host; cloud Gemini stays off by default.',
    nextStep: 'Talk to ProofPath Advisor',
    icon: Bot,
  },
  {
    id: 'trust',
    label: 'Trust Center',
    path: '/dashboard/trust',
    eyebrow: '11 · WATCH THE DETAILS',
    description: 'Review saved opportunities, domain signals, report history, community flags, and available monitoring activity.',
    capability: 'A domain label or absence of community reports is not proof that an organisation is safe.',
    nextStep: 'Open Trust Center',
    icon: ShieldCheck,
  },
];

export function ProofPathLandingPage({ navigate }: { navigate: (path: string) => void }) {
  const { user } = useAuth();
  const [stats, setStats] = useState<PublicStats | null>(null);
  const [featuredOpps, setFeaturedOpps] = useState<OpportunityItem[]>([]);
  const [quickUrl, setQuickUrl] = useState('');
  const [activeModuleId, setActiveModuleId] = useState('advisor');

  useEffect(() => {
    let active = true;
    apiRequest<PublicStats>('/api/public/stats')
      .then((data) => { if (active) setStats(data); })
      .catch(() => {});
    apiRequest<{ items: OpportunityItem[] }>('/api/opportunities?limit=3&sort=verified_recent')
      .then((data) => { if (active) setFeaturedOpps(data.items); })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  const activeModule = useMemo(
    () => PRODUCT_MODULES.find((module) => module.id === activeModuleId) || PRODUCT_MODULES[0],
    [activeModuleId]
  );
  const ActiveModuleIcon = activeModule.icon;

  const handleQuickVerify = (event: React.FormEvent) => {
    event.preventDefault();
    navigate(quickUrl.trim() ? '/verify?url=' + encodeURIComponent(quickUrl.trim()) : '/verify');
  };

  const openWorkspace = () => navigate(user ? '/dashboard' : '/register');

  return (
    <div className="pp-public-canvas pp-depth-page pp-depth-landing">
      <section className="relative isolate overflow-hidden">
        <div className="pointer-events-none absolute inset-0 pp-hero-ambient" aria-hidden="true" />
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:pb-24 lg:pt-20">
          <div className="relative z-10 lg:col-span-6">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#CAD7C0] bg-white/80 px-3 py-1.5 font-mono text-[10px] font-bold tracking-[0.15em] text-[#344531] uppercase shadow-sm dark:border-[#344339] dark:bg-[#141B17]/80 dark:text-[#C5F36A]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#8CB34F]" />
              Evidence intelligence · Student protection
            </p>
            <h1 className="mt-6 max-w-2xl font-display text-[clamp(2.8rem,6vw,5.25rem)] font-extrabold leading-[0.96] tracking-[-0.065em] text-[#101713] dark:text-[#F7F7F0]" style={{ textWrap: 'balance' }}>
              Your next step deserves <span className="text-[#668A38] dark:text-[#C5F36A]">proof.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-[#455044] dark:text-[#A9B5A6] sm:text-lg">
              One thoughtful workspace for discovering global opportunities, checking eligibility, reviewing evidence limits, and turning your next application into a clear plan.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button type="button" onClick={openWorkspace} className="group inline-flex items-center gap-2 rounded-xl bg-[#101713] px-5 py-3 text-sm font-bold text-[#C5F36A] shadow-lg shadow-[#101713]/15 transition-all hover:-translate-y-0.5 hover:bg-[#263329] dark:bg-[#C5F36A] dark:text-[#101713] dark:hover:bg-[#B5E458]">
                {user ? 'Open your Workspace' : 'Create Student Account'}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
              <button type="button" onClick={() => navigate('/opportunities')} className="inline-flex items-center gap-2 rounded-xl border border-[#C8D2C1] bg-white/75 px-5 py-3 text-sm font-semibold text-[#1D2520] transition-colors hover:border-[#8FA47E] hover:bg-white dark:border-[#354139] dark:bg-[#141B17]/75 dark:text-[#F7F7F0] dark:hover:bg-[#1D2520]">
                Explore opportunities <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#5E6B5B] dark:text-[#8C9A88]">
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-[#668A38] dark:text-[#C5F36A]" /> Clear review limits</span>
              <span className="inline-flex items-center gap-1.5"><LockKeyhole className="h-3.5 w-3.5 text-[#668A38] dark:text-[#C5F36A]" /> Account-based workspace</span>
              <span className="inline-flex items-center gap-1.5"><Layers3 className="h-3.5 w-3.5 text-[#668A38] dark:text-[#C5F36A]" /> 11 connected modules</span>
            </div>

            <form onSubmit={handleQuickVerify} className="mt-9 flex flex-col gap-2 rounded-2xl border border-[#D7DDD0] bg-white/90 p-2 shadow-[0_16px_40px_rgba(16,23,19,0.07)] backdrop-blur sm:flex-row dark:border-[#344339] dark:bg-[#141B17]/90">
              <label className="flex min-w-0 flex-1 items-center gap-3 px-3">
                <Search className="h-4 w-4 shrink-0 text-[#71806E]" />
                <input type="url" value={quickUrl} onChange={(event) => setQuickUrl(event.target.value)} placeholder="Paste an opportunity URL to review" aria-label="Opportunity URL to review" className="h-11 min-w-0 flex-1 bg-transparent text-sm text-[#101713] outline-none placeholder:text-[#879381] dark:text-[#F7F7F0]" />
              </label>
              <button type="submit" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#EAF2DF] px-4 text-sm font-bold text-[#263C25] transition-colors hover:bg-[#DCEBCB] dark:bg-[#263329] dark:text-[#C5F36A] dark:hover:bg-[#344339]">
                Check an opportunity <ArrowRight className="h-4 w-4" />
              </button>
            </form>
            <p className="mt-2 pl-1 text-[11px] leading-relaxed text-[#71806E] dark:text-[#8C9A88]">
              URL reachability and basic risk cues only in the current no-cost review mode; no independent source confirmation.
            </p>
          </div>

          <div className="relative lg:col-span-6">
            <div className="pp-hero-stage" role="img" aria-label="A layered 3D-style ProofPath evidence intelligence interface with connected opportunity, eligibility, and application nodes">
              <div className="pp-hero-stage__grid" />
              <div className="pp-hero-stage__eyebrow">
                <span>PROOFPATH / INTELLIGENCE MAP</span>
                <span className="pp-hero-stage__live"><i /> SYSTEM OVERVIEW</span>
              </div>
              <div className="pp-hero-orbit pp-hero-orbit--one" />
              <div className="pp-hero-orbit pp-hero-orbit--two" />
              <div className="pp-hero-orbit pp-hero-orbit--three" />
              <div className="pp-hero-core">
                <div className="pp-hero-core__inner">
                  <span className="pp-hero-core__mark">P</span>
                  <span className="pp-hero-core__label">PROOFPATH AI</span>
                  <span className="pp-hero-core__caption">Evidence → Clarity → Action</span>
                </div>
              </div>
              <div className="pp-hero-node pp-hero-node--top">
                <span className="pp-hero-node__icon"><GraduationCap /></span>
                <span><b>OPPORTUNITY</b><small>Discover & compare</small></span>
                <span className="pp-hero-node__index">01</span>
              </div>
              <div className="pp-hero-node pp-hero-node--right">
                <span className="pp-hero-node__icon"><ShieldCheck /></span>
                <span><b>ELIGIBILITY</b><small>Rules-based fit</small></span>
                <span className="pp-hero-node__index">02</span>
              </div>
              <div className="pp-hero-node pp-hero-node--bottom">
                <span className="pp-hero-node__icon"><Workflow /></span>
                <span><b>APPLICATION</b><small>Track next steps</small></span>
                <span className="pp-hero-node__index">03</span>
              </div>
              <div className="pp-hero-node pp-hero-node--left">
                <span className="pp-hero-node__icon"><Bot /></span>
                <span><b>ADVISOR</b><small>Plan with context</small></span>
                <span className="pp-hero-node__index">04</span>
              </div>
              <div className="pp-hero-stage__foot">
                <span><i /> PERSONAL WORKSPACE</span>
                <span>11 MODULES · ONE FLOW</span>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-[#D7DDD0] bg-white/70 px-3 py-3 text-center dark:border-[#344339] dark:bg-[#141B17]/70">
                <p className="font-mono text-lg font-bold text-[#101713] dark:text-[#C5F36A]">01</p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-[#71806E]">Discover</p>
              </div>
              <div className="rounded-xl border border-[#D7DDD0] bg-white/70 px-3 py-3 text-center dark:border-[#344339] dark:bg-[#141B17]/70">
                <p className="font-mono text-lg font-bold text-[#101713] dark:text-[#C5F36A]">02</p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-[#71806E]">Evaluate</p>
              </div>
              <div className="rounded-xl border border-[#D7DDD0] bg-white/70 px-3 py-3 text-center dark:border-[#344339] dark:bg-[#141B17]/70">
                <p className="font-mono text-lg font-bold text-[#101713] dark:text-[#C5F36A]">03</p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-[#71806E]">Prepare</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 overflow-hidden rounded-2xl border border-[#D7DDD0] bg-white/80 shadow-sm backdrop-blur md:grid-cols-4 dark:border-[#344339] dark:bg-[#141B17]/80">
          <div className="border-b border-r border-[#E4E8E0] p-4 sm:p-5 md:border-b-0 dark:border-[#232D27]">
            <p className="font-mono text-3xl font-bold tabular-nums text-[#101713] dark:text-[#C5F36A]">{stats ? stats.totalOpportunities : '—'}</p>
            <p className="mt-1 text-xs text-[#5E6B5B] dark:text-[#8C9A88]">Directory records</p>
          </div>
          <div className="border-b border-[#E4E8E0] p-4 sm:p-5 md:border-b-0 md:border-r dark:border-[#232D27]">
            <p className="font-mono text-3xl font-bold tabular-nums text-[#101713] dark:text-[#F7F7F0]">{stats ? stats.verifiedOpportunities : '—'}</p>
            <p className="mt-1 text-xs text-[#5E6B5B] dark:text-[#8C9A88]">Verified records</p>
          </div>
          <div className="border-r border-[#E4E8E0] p-4 sm:p-5 dark:border-[#232D27]">
            <p className="font-mono text-3xl font-bold tabular-nums text-[#101713] dark:text-[#F7F7F0]">{stats ? stats.verificationReports : '—'}</p>
            <p className="mt-1 text-xs text-[#5E6B5B] dark:text-[#8C9A88]">Evidence reports</p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="font-mono text-3xl font-bold tabular-nums text-[#101713] dark:text-[#F7F7F0]">11</p>
            <p className="mt-1 text-xs text-[#5E6B5B] dark:text-[#8C9A88]">Workspace modules</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-5">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#668A38] dark:text-[#C5F36A]">THE STUDENT WORKSPACE</p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#101713] dark:text-[#F7F7F0] sm:text-4xl">One journey. Eleven connected tools.</h2>
            <p className="mt-4 text-sm leading-7 text-[#5E6B5B] dark:text-[#A9B5A6]">Move from finding an opportunity to checking its requirements, planning your application, and reviewing the information you have stored.</p>
          </div>
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#D7DDD0] bg-white p-5 shadow-sm dark:border-[#344339] dark:bg-[#141B17] sm:p-6">
              <div className="flex items-center justify-between gap-3 border-b border-[#E4E8E0] pb-4 dark:border-[#232D27]">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF2DF] text-[#344F2D] dark:bg-[#263329] dark:text-[#C5F36A]"><ActiveModuleIcon className="h-5 w-5" /></span>
                  <div>
                    <p className="font-mono text-[9px] font-bold uppercase tracking-[0.17em] text-[#71806E]">{activeModule.eyebrow}</p>
                    <h3 className="mt-1 text-base font-bold text-[#101713] dark:text-[#F7F7F0]">{activeModule.label}</h3>
                  </div>
                </div>
                <span className="rounded-full border border-[#D7DDD0] px-2.5 py-1 font-mono text-[9px] font-bold text-[#52634C] dark:border-[#354139] dark:text-[#C5F36A]">MODULE PREVIEW</span>
              </div>
              <p className="mt-4 text-sm leading-7 text-[#455044] dark:text-[#A9B5A6]">{activeModule.description}</p>
              <div className="mt-4 rounded-xl bg-[#F4F6EF] p-3.5 dark:bg-[#0C110E]">
                <p className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#668A38] dark:text-[#C5F36A]">What it does today</p>
                <p className="mt-1 text-xs leading-relaxed text-[#455044] dark:text-[#A9B5A6]">{activeModule.capability}</p>
              </div>
              <button type="button" onClick={() => navigate(activeModule.path)} className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#101713] underline decoration-[#C5F36A] decoration-2 underline-offset-4 dark:text-[#C5F36A]">
                {activeModule.nextStep} <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {PRODUCT_MODULES.map((module, index) => {
            const Icon = module.icon;
            const selected = activeModuleId === module.id;
            return (
              <button key={module.id} type="button" onClick={() => setActiveModuleId(module.id)} aria-pressed={selected} className={'pp-module-tile group flex min-h-[118px] flex-col items-start justify-between rounded-2xl border p-4 text-left transition-all ' + (selected ? 'is-selected border-[#101713] bg-[#101713] text-[#F7F7F0] shadow-lg shadow-[#101713]/10 dark:border-[#C5F36A] dark:bg-[#1D2520]' : 'border-[#D7DDD0] bg-white/85 text-[#101713] hover:-translate-y-0.5 hover:border-[#9CAD90] hover:shadow-md dark:border-[#344339] dark:bg-[#141B17] dark:text-[#F7F7F0]')}>
                <span className={'flex h-9 w-9 items-center justify-center rounded-xl ' + (selected ? 'bg-[#C5F36A] text-[#101713]' : 'bg-[#EAF2DF] text-[#344F2D] dark:bg-[#263329] dark:text-[#C5F36A]')}><Icon className="h-4 w-4" /></span>
                <span className="mt-4 flex w-full items-center justify-between gap-2">
                  <span className="text-xs font-bold">{module.label}</span>
                  <span className="font-mono text-[9px] opacity-60">{String(index + 1).padStart(2, '0')}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="overflow-hidden border-y border-[#26352B] bg-[#101713] py-16 text-[#F7F7F0]">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
          <div className="lg:col-span-5">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#C5F36A]">PROOFPATH ADVISOR · ENGLISH + বাংলা</p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">An advisor that explains the next step—not just the answer.</h2>
            <p className="mt-4 text-sm leading-7 text-[#A9B5A6]">Use structured guided workflows to think through eligibility gaps, opportunity requirements, application preparation, and safer decisions. Your advisor experience is designed to show its limits and explain where its information came from.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" onClick={() => navigate('/dashboard/assistant')} className="inline-flex items-center gap-2 rounded-xl bg-[#C5F36A] px-5 py-3 text-sm font-bold text-[#101713] transition-colors hover:bg-[#B5E458]">Open AI Advisor <ArrowRight className="h-4 w-4" /></button>
              <button type="button" onClick={() => navigate('/responsible-ai')} className="inline-flex items-center gap-2 rounded-xl border border-[#3A493E] px-5 py-3 text-sm font-semibold text-[#F7F7F0] hover:bg-[#1D2520]">AI privacy & limitations</button>
            </div>
          </div>
          <div className="lg:col-span-7">
            <div className="pp-advisor-showcase">
              <div className="pp-advisor-showcase__top">
                <span className="inline-flex items-center gap-2"><span className="pp-advisor-showcase__dot" /> ADVISOR WORKSPACE</span>
                <span className="font-mono text-[9px] tracking-wider text-[#9EAD9B]">GUIDED MODE · READY</span>
              </div>
              <div className="pp-advisor-showcase__body">
                <div className="pp-advisor-orb"><span /><i /><b /></div>
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#C5F36A]">PROOFPATH GUIDED ADVISOR</p>
                  <h3 className="mt-2 text-lg font-bold text-[#F7F7F0]">Let’s turn your goal into a practical plan.</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#A9B5A6]">Start with your study stage, a published opportunity, or one question you need to work through.</p>
                </div>
              </div>
              <div className="pp-advisor-showcase__prompts">
                <span>PROFILE REVIEW</span><span>ELIGIBILITY GAPS</span><span>APPLICATION ROADMAP</span><span>SAFETY CHECKLIST</span>
              </div>
              <div className="pp-advisor-showcase__note"><LockKeyhole className="h-3.5 w-3.5" /> Guided Mode is available without a paid model API. Optional providers are subject to deployment configuration and privacy safeguards.</div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#668A38] dark:text-[#C5F36A]">EVIDENCE INTELLIGENCE</p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#101713] dark:text-[#F7F7F0] sm:text-4xl">Clear about what was checked—and what was not.</h2>
          <p className="mt-4 text-sm leading-7 text-[#5E6B5B] dark:text-[#A9B5A6]">Student protection starts with honest evidence boundaries. ProofPath records submitted details, checks URL reachability where applicable, detects a limited set of risk cues, and keeps review history available. It does not label an opportunity as safe just because a URL opens.</p>
        </div>
        <div className="mt-9 grid gap-4 md:grid-cols-3">
          <article className="pp-card rounded-2xl border border-[#D7DDD0] bg-white p-6 dark:border-[#344339] dark:bg-[#141B17]">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF2DF] text-[#344F2D] dark:bg-[#263329] dark:text-[#C5F36A]"><Search className="h-5 w-5" /></span>
            <p className="mt-5 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#668A38] dark:text-[#C5F36A]">01 · INPUT CHECK</p>
            <h3 className="mt-2 text-base font-bold text-[#101713] dark:text-[#F7F7F0]">Reachability & basic cues</h3>
            <p className="mt-2 text-sm leading-6 text-[#5E6B5B] dark:text-[#A9B5A6]">URL reachability checks and limited risk-pattern review for submitted text.</p>
          </article>
          <article className="pp-card rounded-2xl border border-[#D7DDD0] bg-white p-6 dark:border-[#344339] dark:bg-[#141B17]">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF2DF] text-[#344F2D] dark:bg-[#263329] dark:text-[#C5F36A]"><ShieldAlert className="h-5 w-5" /></span>
            <p className="mt-5 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#668A38] dark:text-[#C5F36A]">02 · REVIEW BOUNDARY</p>
            <h3 className="mt-2 text-base font-bold text-[#101713] dark:text-[#F7F7F0]">Uncertainty stays visible</h3>
            <p className="mt-2 text-sm leading-6 text-[#5E6B5B] dark:text-[#A9B5A6]">Current no-cost checks do not independently confirm funding, fees, deadlines, or organisation identity. New reports remain INSUFFICIENT_EVIDENCE.</p>
          </article>
          <article className="pp-card rounded-2xl border border-[#D7DDD0] bg-white p-6 dark:border-[#344339] dark:bg-[#141B17]">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF2DF] text-[#344F2D] dark:bg-[#263329] dark:text-[#C5F36A]"><FileText className="h-5 w-5" /></span>
            <p className="mt-5 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#668A38] dark:text-[#C5F36A]">03 · RECORD KEEPING</p>
            <h3 className="mt-2 text-base font-bold text-[#101713] dark:text-[#F7F7F0]">Saved review history</h3>
            <p className="mt-2 text-sm leading-6 text-[#5E6B5B] dark:text-[#A9B5A6]">Keep a structured record of submissions, report summaries, detected cues, and follow-up actions.</p>
          </article>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#D7DDD0] bg-[#F0F4E9] px-5 py-4 dark:border-[#344339] dark:bg-[#141B17]">
          <p className="max-w-2xl text-xs leading-relaxed text-[#455044] dark:text-[#A9B5A6]">A successful URL check is not an endorsement. Verify important details directly with the university, organisation, or official program portal.</p>
          <button type="button" onClick={() => navigate('/how-it-works')} className="inline-flex items-center gap-2 text-xs font-bold text-[#263C25] underline decoration-[#9DBD76] underline-offset-4 dark:text-[#C5F36A]">Read the review methodology <ArrowUpRight className="h-3.5 w-3.5" /></button>
        </div>
      </section>

      <section className="border-y border-[#E4E8E0] bg-white py-16 dark:border-[#232D27] dark:bg-[#141B17]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#668A38] dark:text-[#C5F36A]">CATALOGUE SNAPSHOT</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#101713] dark:text-[#F7F7F0]">Explore published opportunities.</h2>
              <p className="mt-2 text-sm text-[#5E6B5B] dark:text-[#8C9A88]">Only records currently published in the ProofPath directory are shown here.</p>
            </div>
            <button type="button" onClick={() => navigate('/opportunities')} className="inline-flex items-center gap-2 text-sm font-bold text-[#101713] underline decoration-[#C5F36A] decoration-2 underline-offset-4 dark:text-[#C5F36A]">Open full directory <ArrowUpRight className="h-4 w-4" /></button>
          </div>
          {featuredOpps.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
              {featuredOpps.map((opportunity) => (
                <article key={opportunity.id} className="pp-card flex flex-col justify-between rounded-2xl border border-[#E4E8E0] bg-[#FBFCF8] p-6 dark:border-[#232D27] dark:bg-[#0C110E]">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-wider text-[#71806E]">
                      <span>{opportunity.category} · {opportunity.country}</span>
                      <VerificationStatusTag status={opportunity.verificationStatus} />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-bold text-[#101713] dark:text-[#F7F7F0]">{opportunity.title}</h3>
                    <p className="mt-1 text-xs font-semibold text-[#5E6B5B] dark:text-[#8C9A88]">{opportunity.organization}</p>
                    <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-[#5E6B5B] dark:text-[#A9B5A6]">{opportunity.description}</p>
                  </div>
                  <div className="mt-5 border-t border-[#E4E8E0] pt-4 dark:border-[#232D27]">
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="text-[#71806E]">Recorded deadline</span>
                      <span className="font-mono font-semibold text-[#101713] dark:text-[#F7F7F0]">{opportunity.deadline}</span>
                    </div>
                    <button type="button" onClick={() => navigate('/opportunities/' + opportunity.id)} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#D7DDD0] py-2.5 text-xs font-bold text-[#101713] hover:bg-white dark:border-[#354139] dark:text-[#F7F7F0] dark:hover:bg-[#1D2520]">Inspect opportunity <ArrowUpRight className="h-3.5 w-3.5" /></button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-dashed border-[#CAD4C2] bg-[#F7F9F3] px-6 py-12 text-center dark:border-[#354139] dark:bg-[#0C110E]">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF2DF] text-[#344F2D] dark:bg-[#263329] dark:text-[#C5F36A]"><GraduationCap className="h-6 w-6" /></div>
              <h3 className="mt-4 text-base font-bold text-[#101713] dark:text-[#F7F7F0]">The reviewed directory is being built.</h3>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-[#5E6B5B] dark:text-[#A9B5A6]">There are no published opportunity records to feature right now. We do not invent listings or display sample programs as if they were verified.</p>
              <button type="button" onClick={() => navigate('/opportunities')} className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#263C25] underline decoration-[#9DBD76] underline-offset-4 dark:text-[#C5F36A]">Visit the directory <ArrowRight className="h-4 w-4" /></button>
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 rounded-[28px] border border-[#D7DDD0] bg-[#F0F4E9] p-6 dark:border-[#344339] dark:bg-[#141B17] sm:p-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#668A38] dark:text-[#C5F36A]">START WITH A CLEAR PLAN</p>
            <h2 className="mt-3 max-w-3xl font-display text-3xl font-bold tracking-tight text-[#101713] dark:text-[#F7F7F0] sm:text-4xl">Build a thoughtful opportunity pipeline—one verified detail at a time.</h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-[#5E6B5B] dark:text-[#A9B5A6]">Create a free student workspace to organise profile criteria, compare published records, track applications, and keep your review history together.</p>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
            <button type="button" onClick={openWorkspace} className="inline-flex items-center gap-2 rounded-xl bg-[#101713] px-5 py-3 text-sm font-bold text-[#C5F36A] hover:bg-[#263329] dark:bg-[#C5F36A] dark:text-[#101713]"> {user ? 'Open Workspace' : 'Create Account'} <ArrowRight className="h-4 w-4" /></button>
            <button type="button" onClick={() => navigate('/features')} className="inline-flex items-center gap-2 rounded-xl border border-[#C8D2C1] px-5 py-3 text-sm font-semibold text-[#263329] hover:bg-white dark:border-[#354139] dark:text-[#F7F7F0] dark:hover:bg-[#1D2520]">All capabilities <ArrowUpRight className="h-4 w-4" /></button>
          </div>
        </div>
      </section>
    </div>
  );
}
