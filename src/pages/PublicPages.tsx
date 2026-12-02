import React, { useEffect, useState } from 'react';
import { ProofPathLandingPage } from './ProofPathLandingPage';
import {
  ArrowRight,
  Bot,
  Check,
  Compass,
  ExternalLink,
  FileCheck2,
  Github,
  GitCompareArrows,
  Kanban,
  Linkedin,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import type { OpportunityItem, VerificationReport } from '../types';
import { Reveal, VerificationStatusTag } from '../components/ui/Common';
import evidenceAuditImage from '../assets/images/feature_evidence_audit_1794640632183.jpg';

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

export function DemoAccessPage({ navigate }: { navigate: (path: string) => void }) {
  return (
    <div className="mx-auto flex min-h-[55vh] max-w-2xl flex-col justify-center px-4 py-14 sm:px-6">
      <div className="rounded-2xl border border-amber-300 bg-amber-50 p-7 dark:border-amber-900 dark:bg-amber-950/30">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-amber-900 dark:text-amber-200">
          <ShieldAlert className="h-4 w-4" /> Read-only public demo
        </div>
        <h1 className="mt-3 font-display text-2xl font-bold text-[#101713] dark:text-[#F7F7F0]">Student accounts are disabled</h1>
        <p className="mt-3 text-sm leading-6 text-[#455044] dark:text-[#C5CEC0]">This preview is for exploring public pages only. Registration, sign-in, uploads, application submissions, contact submissions and other data-changing actions are disabled. Do not enter real personal information.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={() => navigate('/opportunities')} className="rounded-lg bg-[#101713] px-4 py-2.5 text-sm font-semibold text-white dark:bg-[#C5F36A] dark:text-[#101713]">Browse catalogue</button>
          <button type="button" onClick={() => navigate('/find-a-path')} className="rounded-lg border border-[#AEB9A8] px-4 py-2.5 text-sm font-semibold text-[#101713] dark:border-[#465346] dark:text-[#F7F7F0]">Explore Pathfinder</button>
        </div>
      </div>
    </div>
  );
}

export function LandingPage({ navigate }: { navigate: (path: string) => void }) {
  return <ProofPathLandingPage navigate={navigate} />;
}

export function FeaturesPage({ navigate }: { navigate: (path: string) => void }) {
  const blocks = [
    {
      title: 'Evidence Relationship Explorer',
      detail: 'Review saved report fields and any source links already attached to a report. New no-cost reviews do not extract claims or retrieve independent sources.',
    },
    {
      title: 'Opportunity Intelligence Score',
      detail: 'Weighted 0–100 readiness metric calculated transparently from profile, match, checklist, and safety data.',
    },
    {
      title: 'Deterministic Eligibility Matching',
      detail: 'Evaluates GPA normalization, nationality rules, English test thresholds, age brackets, and deadlines without guessing.',
    },
    {
      title: 'Opportunity Trust Profiles',
      detail: 'Domain classification, organization identity, historical audit counts, and community safety indicators per program.',
    },
    {
      title: 'Application Readiness & Calendar',
      detail: 'Kanban, table list, and monthly deadline calendar views with missing-document readiness checklists.',
    },
    {
      title: 'Bilingual AI Opportunity Advisor (EN / বাংলা)',
      detail: 'Guided Mode summarizes your profile and saved records; optional model replies receive only the current redacted message.',
    },
  ];

  return (
    <div className="pp-depth-page pp-depth-public-copy mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="font-mono text-xs font-semibold tracking-wider text-[#5E6B5B] uppercase dark:text-[#C5F36A]">
          System Architecture
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[#101713] sm:text-4xl dark:text-[#F7F7F0]">
          Platform Capabilities
        </h1>
        <p className="mt-3 text-base text-[#5E6B5B] dark:text-[#8C9A88]">
          Existing account workflows use stored records and server validation. Eligibility uses deterministic rules; optional AI replies do not verify opportunities or external sources.
        </p>
      </div>
      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {blocks.map((b, idx) => (
          <div
            key={b.title}
            className="rounded-xl border border-[#E4E8E0] bg-white p-6 dark:border-[#232D27] dark:bg-[#141B17]"
          >
            <p className="font-mono text-xs font-semibold text-[#5E6B5B] dark:text-[#C5F36A]">
              0{idx + 1}.
            </p>
            <h2 className="mt-2 font-display text-lg font-bold text-[#101713] dark:text-[#F7F7F0]">{b.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#455044] dark:text-[#A9B5A6]">{b.detail}</p>
          </div>
        ))}
      </div>
      <div className="mt-10">
        <button
          type="button"
          onClick={() => navigate('/verify')}
          className="rounded-lg bg-[#101713] px-5 py-2.5 text-sm font-semibold text-[#C5F36A] hover:bg-[#1D2520] dark:bg-[#C5F36A] dark:text-[#101713]"
        >
          Launch Verification Engine
        </button>
      </div>
    </div>
  );
}

export function HowItWorksPage({ navigate }: { navigate: (path: string) => void }) {
  const tiers = [
    { name: 'VERIFIED', desc: 'Use this status only when an authoritative organization, government, or university source directly confirms the opportunity and its terms.' },
    { name: 'SUPPORTED', desc: 'Stored credible independent or official evidence supports key claims, while some details still need review.' },
    { name: 'CONTRADICTED', desc: 'Stored primary evidence conflicts with one or more claims. Resolve the conflict before relying on the listing.' },
    { name: 'UNVERIFIED', desc: 'No authoritative confirmation is recorded. This status alone does not prove fraud.' },
    { name: 'INSUFFICIENT_EVIDENCE', desc: 'The saved record does not contain enough concrete evidence to confirm or refute its claims.' },
    { name: 'EXPIRED', desc: 'The recorded deadline has passed. Check the official page for a formal extension or a new application cycle.' },
  ];

  return (
    <div className="pp-depth-page pp-depth-public-copy mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold text-[#101713] sm:text-4xl dark:text-[#F7F7F0]">
        Verification Methodology
      </h1>
      <p className="mt-3 max-w-2xl text-base text-[#5E6B5B] dark:text-[#8C9A88]">
        Current no-cost reviews report URL reachability and basic risk cues but do not extract document contents or retrieve independent evidence. New reports therefore remain INSUFFICIENT_EVIDENCE. The labels below describe status values stored in reports and directory records; review any linked source and its date directly.
      </p>

      <div className="mt-10 space-y-4">
        {tiers.map((t) => (
          <div
            key={t.name}
            className="flex flex-col justify-between gap-3 rounded-xl border border-[#E4E8E0] bg-white p-5 sm:flex-row sm:items-center dark:border-[#232D27] dark:bg-[#141B17]"
          >
            <span className="font-mono text-xs font-bold text-[#101713] dark:text-[#C5F36A]">
              {t.name}
            </span>
            <p className="flex-1 text-sm text-[#455044] dark:text-[#A9B5A6]">{t.desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => navigate('/verify')}
          className="rounded-lg bg-[#101713] px-5 py-2.5 text-sm font-semibold text-[#C5F36A] hover:bg-[#1D2520] dark:bg-[#C5F36A] dark:text-[#101713]"
        >
          Audit an Opportunity
        </button>
        <button
          type="button"
          onClick={() => navigate('/responsible-ai')}
          className="rounded-lg border border-[#E4E8E0] px-5 py-2.5 text-sm font-semibold text-[#101713] hover:bg-white dark:border-[#232D27] dark:text-[#F7F7F0] dark:hover:bg-[#141B17]"
        >
          Responsible AI standards
        </button>
      </div>
    </div>
  );
}

export function PricingPage({ navigate }: { navigate: (path: string) => void }) {
  const plans = [
    {
      audience: 'For individual students',
      name: 'Student Core',
      price: '$0',
      cadence: 'Free access · No subscription',
      features: [
        'URL/text review and file type/size checks (no document extraction)',
        'Saved report history, any stored source links & PDF export',
        'Opportunity directory, Trust Profiles & Match Intelligence',
        'Opportunity Intelligence Score & Eligibility Matrix',
        'Application Kanban, List & Calendar tracker',
      ],
      cta: 'Create Student Account',
      action: () => navigate('/register'),
      highlight: false,
    },
    {
      audience: 'For university advising teams',
      name: 'Institutional pilot',
      price: 'By request',
      cadence: 'No self-serve billing',
      features: [
        'Role-protected moderation and operations console',
        'Opportunity publishing and content workflows',
        'Trust & Safety and AI usage views for authorized staff',
        'Discuss a pilot; organization-specific workspaces are not enabled yet',
      ],
      cta: 'Discuss an institutional pilot',
      action: () => navigate('/contact'),
      highlight: true,
    },
  ];

  return (
    <div className="pp-depth-page pp-depth-pricing mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center">
        <h1 className="font-display text-3xl font-bold text-[#101713] sm:text-4xl dark:text-[#F7F7F0]">
          Student access is free. Institutional pilots are scoped together.
        </h1>
        <p className="mt-3 text-base text-[#5E6B5B] dark:text-[#8C9A88]">
          Student verification and opportunity planning are available without a subscription. Contact us to discuss current institution workflows; self-service seat billing is not enabled.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        {plans.map((p) => (
          <div
            key={p.name}
            className={`flex flex-col justify-between rounded-2xl border p-8 ${
              p.highlight
                ? 'border-[#101713] bg-[#101713] text-[#F7F7F0] dark:border-[#C5F36A] dark:bg-[#141B17]'
                : 'border-[#E4E8E0] bg-white text-[#101713] dark:border-[#232D27] dark:bg-[#141B17] dark:text-[#F7F7F0]'
            }`}
          >
            <div>
              <p className={`font-mono text-xs font-semibold uppercase ${p.highlight ? 'text-[#C5F36A]' : 'text-[#5E6B5B] dark:text-[#8C9A88]'}`}>
                {p.audience}
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold">{p.name}</h2>
              <div className="mt-4 flex flex-wrap items-baseline gap-2">
                <span className={`font-mono font-bold ${p.price === 'By request' ? 'text-2xl' : 'text-4xl tabular-nums'}`}>{p.price}</span>
                <span className={`text-sm ${p.highlight ? 'text-[#A9B5A6]' : 'text-[#5E6B5B] dark:text-[#8C9A88]'}`}>
                  {p.cadence}
                </span>
              </div>
              <ul className="mt-6 space-y-3">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm">
                    <Check className={`mt-0.5 h-4 w-4 shrink-0 ${p.highlight ? 'text-[#C5F36A]' : 'text-[#101713] dark:text-[#C5F36A]'}`} />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={p.action}
              className={`mt-8 w-full rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
                p.highlight
                  ? 'bg-[#C5F36A] text-[#101713] hover:bg-[#b5e458]'
                  : 'border border-[#E4E8E0] text-[#101713] hover:bg-[#F7F7F0] dark:border-[#232D27] dark:text-[#F7F7F0] dark:hover:bg-[#1D2520]'
              }`}
            >
              {p.cta}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AboutPage() {
  const principles = [
    {
      number: '01',
      title: 'Review basis and limits stay visible',
      body: 'Saved reports preserve any source links they contain and explain review limits. New no-cost reviews do not retrieve independent sources.',
    },
    {
      number: '02',
      title: 'Unknown stays unknown',
      body: 'Missing profile details and weak evidence remain visible as gaps. They are never quietly counted as a pass.',
    },
    {
      number: '03',
      title: 'A check is guidance, not a decision',
      body: 'Eligibility rules help students plan. Admissions offices and program hosts make the final funding and selection decisions.',
    },
  ];

  return (
    <div className="pp-depth-page pp-depth-public-copy mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <p className="font-mono text-xs font-semibold tracking-[0.14em] text-[#668A38] uppercase dark:text-[#C5F36A]">A clearer path through opportunity</p>
      <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-[#101713] sm:text-5xl dark:text-[#F7F7F0]">
        About ProofPath AI
      </h1>
      <p className="mt-5 max-w-3xl text-base leading-relaxed text-[#455044] dark:text-[#A9B5A6]">
        International students navigate scholarship announcements, internship offers, and study-abroad portals alongside impersonation scams and misleading fee-charging intermediaries. ProofPath AI helps students and advisors explore opportunity records, check stored criteria, and review submitted links with clear limits on what each check establishes.
      </p>
      <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
        {principles.map((principle) => (
          <article key={principle.number} className="pp-card rounded-2xl border border-[#E4E8E0] bg-white p-5 dark:border-[#232D27] dark:bg-[#141B17]">
            <p className="font-mono text-xs font-semibold tracking-wider text-[#668A38] dark:text-[#C5F36A]">{principle.number}</p>
            <h2 className="mt-4 font-display text-lg font-bold text-[#101713] dark:text-[#F7F7F0]">{principle.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5E6B5B] dark:text-[#A9B5A6]">{principle.body}</p>
          </article>
        ))}
      </div>
      <section className="pp-founder-card mt-10 rounded-2xl border border-[#D7DDD0] bg-white p-6 shadow-lg dark:border-[#344339] dark:bg-[#141B17] sm:p-8" aria-labelledby="founder-heading">
        <div className="grid gap-6 sm:grid-cols-[auto_1fr] sm:items-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-[#C5F36A]/50 bg-[#101713] font-display text-2xl font-bold text-[#C5F36A] shadow-[inset_0_0_22px_rgba(197,243,106,0.16)]">F</div>
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#668A38] dark:text-[#C5F36A]">Founder</p>
            <h2 id="founder-heading" className="mt-1 font-display text-xl font-bold text-[#101713] dark:text-[#F7F7F0]">Md. Minhazur Rahman Fahim</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#5E6B5B] dark:text-[#A9B5A6]">Building ProofPath AI to make student opportunity research and application decisions easier to inspect.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a href="https://www.linkedin.com/in/md-minhazur-rahman-fahim-469b03447/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-[#E4E8E0] px-3 py-2 text-xs font-semibold text-[#243329] transition-transform hover:-translate-y-0.5 hover:rotate-[-1deg] hover:shadow-md dark:border-[#354139] dark:text-[#D5DDD2]"><Linkedin className="h-4 w-4" /> LinkedIn <ExternalLink className="h-3 w-3" /></a>
              <a href="https://github.com/fahim1252375-maker" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-[#E4E8E0] px-3 py-2 text-xs font-semibold text-[#243329] transition-transform hover:-translate-y-0.5 hover:rotate-[1deg] hover:shadow-md dark:border-[#354139] dark:text-[#D5DDD2]"><Github className="h-4 w-4" /> GitHub <ExternalLink className="h-3 w-3" /></a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export function ContactPage() {
  const { addToast } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await apiRequest('/api/contact', {
        method: 'POST',
        body: JSON.stringify({ name, email, subject, message }),
      });
      setSent(true);
      addToast({ type: 'success', title: 'Message submitted', description: 'Stored in our support queue.' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pp-depth-page pp-depth-contact mx-auto max-w-2xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold text-[#101713] dark:text-[#F7F7F0]">Contact Team</h1>
      <p className="mt-2 text-sm text-[#5E6B5B] dark:text-[#8C9A88]">
        Report an institutional partnership inquiry, verification question, or security concern.
      </p>

      {sent ? (
        <div className="mt-8 rounded-xl border border-[#C5F36A] bg-white p-6 dark:border-[#C5F36A]/40 dark:bg-[#141B17]">
          <h2 className="font-display text-base font-bold text-[#101713] dark:text-[#C5F36A]">
            Inquiry Received
          </h2>
          <p className="mt-1 text-sm text-[#455044] dark:text-[#A9B5A6]">
            Thank you. Your message has been recorded in our database for review by the ProofPath AI team.
          </p>
          <button
            type="button"
            onClick={() => {
              setSent(false);
              setName('');
              setEmail('');
              setSubject('');
              setMessage('');
            }}
            className="mt-4 rounded-lg bg-[#101713] px-4 py-2 text-xs font-semibold text-[#C5F36A] dark:bg-[#C5F36A] dark:text-[#101713]"
          >
            Send Another Message
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-4 rounded-xl border border-[#E4E8E0] bg-white p-6 dark:border-[#232D27] dark:bg-[#141B17]"
        >
          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
              {error}
            </p>
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#1D2520] dark:text-[#D5DDD2]">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-[#E4E8E0] bg-[#F7F7F0] px-3 text-sm dark:border-[#232D27] dark:bg-[#0C110E]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#1D2520] dark:text-[#D5DDD2]">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-[#E4E8E0] bg-[#F7F7F0] px-3 text-sm dark:border-[#232D27] dark:bg-[#0C110E]"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#1D2520] dark:text-[#D5DDD2]">
              Subject
            </label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[#E4E8E0] bg-[#F7F7F0] px-3 text-sm dark:border-[#232D27] dark:bg-[#0C110E]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#1D2520] dark:text-[#D5DDD2]">
              Message
            </label>
            <textarea
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E4E8E0] bg-[#F7F7F0] p-3 text-sm dark:border-[#232D27] dark:bg-[#0C110E]"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-[#101713] px-5 py-2.5 text-sm font-semibold text-[#C5F36A] hover:bg-[#1D2520] disabled:opacity-50 dark:bg-[#C5F36A] dark:text-[#101713]"
          >
            {submitting ? 'Submitting...' : 'Send Message'}
          </button>
        </form>
      )}
    </div>
  );
}

export function LegalPolicyPage({
  title,
  sections,
}: {
  title: string;
  sections: Array<{ heading: string; body: string }>;
}) {
  return (
    <div className="pp-depth-page pp-depth-legal mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="inline-flex items-center gap-2 font-mono text-xs text-[#5E6B5B] dark:text-[#C5F36A]">
        <ShieldAlert className="h-4 w-4" />
        <span>Governance Standard</span>
      </div>
      <h1 className="mt-2 font-display text-3xl font-bold text-[#101713] dark:text-[#F7F7F0]">{title}</h1>
      <p className="mt-2 font-mono text-xs text-[#5E6B5B]">
        Effective Date: November 2026
      </p>
      <div className="mt-8 space-y-6">
        {sections.map((s) => (
          <section
            key={s.heading}
            className="rounded-xl border border-[#E4E8E0] bg-white p-6 dark:border-[#232D27] dark:bg-[#141B17]"
          >
            <h2 className="font-display text-base font-bold text-[#101713] dark:text-[#F7F7F0]">{s.heading}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#455044] dark:text-[#A9B5A6]">{s.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
