import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  CircleHelp,
  Info,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  EMPTY_FIT_LAB_INPUT,
  evaluateFitLab,
  FIT_LAB_CASE,
  type FitLabCriterion,
  type FitLabInput,
} from '../lib/fitLab';

const fieldClass = 'mt-1 h-11 w-full rounded-lg border border-[#D7DDD0] bg-white px-3 text-sm text-[#101713] outline-none transition focus:border-[#719B42] focus:ring-2 focus:ring-[#C5F36A]/40 dark:border-[#344339] dark:bg-[#0C110E] dark:text-[#F7F7F0]';

function CriterionRow({ item }: { item: FitLabCriterion }) {
  const status = item.status;
  const icon = status === 'met'
    ? <CheckCircle2 className="h-4 w-4 text-[#39834A]" />
    : status === 'unmet'
      ? <XCircle className="h-4 w-4 text-[#B54743]" />
      : <CircleHelp className="h-4 w-4 text-[#9A741E]" />;
  const label = status === 'met' ? 'Met' : status === 'unmet' ? 'Not met' : 'Unknown';

  return (
    <div className="flex items-start gap-3 border-b border-[#E7EBE3] py-3 last:border-0 dark:border-[#26312A]">
      <div className="mt-0.5">{icon}</div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-[#172019] dark:text-[#F7F7F0]">{item.label}</p>
          <span className="text-[11px] font-semibold uppercase tracking-wide text-[#697666] dark:text-[#A9B5A6]">{label}</span>
        </div>
        <p className="mt-1 text-xs leading-5 text-[#5E6B5B] dark:text-[#A9B5A6]">{item.detail}</p>
      </div>
    </div>
  );
}

export function FitLabPage({ navigate }: { navigate: (path: string) => void }) {
  const [input, setInput] = useState<FitLabInput>(EMPTY_FIT_LAB_INPUT);
  const result = useMemo(() => evaluateFitLab(input), [input]);

  const update = <K extends keyof FitLabInput>(key: K, value: FitLabInput[K]) => {
    setInput((previous) => ({ ...previous, [key]: value }));
  };

  const fillExample = () => {
    setInput({
      educationLevel: 'high_school',
      gpa: 4.25,
      gpaScale: 5,
      englishTest: 'IELTS',
      englishScore: 6.5,
      age: 18,
    });
  };

  const statusLabel = result.status === 'meets_sample_rules'
    ? 'Matches this sample'
    : result.status === 'does_not_meet_sample_rules'
      ? 'Some rules do not match'
      : 'More information needed';
  const statusTone = result.status === 'meets_sample_rules'
    ? 'border-[#B8D6A4] bg-[#EDF5E8] text-[#315D36] dark:border-[#3D5B3E] dark:bg-[#19291D] dark:text-[#B7D99D]'
    : result.status === 'does_not_meet_sample_rules'
      ? 'border-[#E8C2BF] bg-[#FBEEEE] text-[#8D3430] dark:border-[#673B38] dark:bg-[#2B1B1A] dark:text-[#F2B7B1]'
      : 'border-[#E8D8A9] bg-[#FBF6E6] text-[#795C17] dark:border-[#67562F] dark:bg-[#2B2618] dark:text-[#F1D58A]';

  return (
    <div className="pp-depth-page mx-auto w-full max-w-7xl space-y-7 px-4 py-10 sm:px-6 lg:px-8">
      <section className="overflow-hidden rounded-2xl border border-[#29372D] bg-[#101713] text-[#F7F7F0] shadow-xl">
        <div className="grid gap-8 p-6 sm:p-9 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#53643E] bg-[#1B2A1C] px-3 py-1 text-[11px] font-semibold tracking-wide text-[#C5F36A]">
              <Sparkles className="h-3.5 w-3.5" />
              INTERACTIVE PRODUCT LAB
            </div>
            <p className="mt-5 font-mono text-[11px] font-semibold tracking-[0.18em] text-[#A6C67D]">EXPLAINABLE ELIGIBILITY · LOCAL-ONLY</p>
            <h1 className="mt-2 max-w-2xl font-display text-3xl font-bold tracking-tight sm:text-4xl">See why a profile matches — or does not.</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#C4CEC0]">Test a student profile against a fictional opportunity and inspect every rule. Missing facts stay unknown; this tool never turns a partial profile into a positive result.</p>
          </div>
          <div className="rounded-xl border border-[#354638] bg-[#17211A] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A6C67D]">Demo case</p>
            <p className="mt-2 text-lg font-semibold">{FIT_LAB_CASE.title}</p>
            <p className="mt-1 text-xs text-[#C4CEC0]">{FIT_LAB_CASE.organization}</p>
            <p className="mt-4 text-xs leading-5 text-[#A9B5A6]">{FIT_LAB_CASE.funding}. Rules are illustrative and exist only to demonstrate the matching engine.</p>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[0.92fr_1.08fr]">
        <section className="rounded-2xl border border-[#DDE3D8] bg-white p-5 shadow-sm dark:border-[#29362E] dark:bg-[#141B17] sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#668A38] dark:text-[#C5F36A]">01 / STUDENT PROFILE</p>
              <h2 className="mt-1 font-display text-xl font-bold text-[#101713] dark:text-[#F7F7F0]">Enter sample details</h2>
            </div>
            <button type="button" onClick={() => setInput(EMPTY_FIT_LAB_INPUT)} className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDE3D8] px-3 py-2 text-xs font-semibold text-[#4D5A4B] hover:bg-[#F7F7F0] dark:border-[#344339] dark:text-[#C5CEC2] dark:hover:bg-[#1D2520]">
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          </div>

          <div className="mt-6 space-y-4">
            <label className="block text-xs font-semibold text-[#42503F] dark:text-[#C5CEC2]">
              Current education stage
              <select className={fieldClass} value={input.educationLevel} onChange={(event) => update('educationLevel', event.target.value as FitLabInput['educationLevel'])}>
                <option value="not_set">Select education stage</option>
                <option value="high_school">High school / HSC</option>
                <option value="undergraduate">Undergraduate</option>
                <option value="masters">Master’s</option>
                <option value="phd">PhD</option>
              </select>
            </label>

            <div className="grid grid-cols-[1fr_112px] gap-3">
              <label className="block text-xs font-semibold text-[#42503F] dark:text-[#C5CEC2]">
                GPA
                <input className={fieldClass} type="number" min="0" max={input.gpaScale} step="0.01" inputMode="decimal" placeholder="e.g. 4.25" value={input.gpa ?? ''} onChange={(event) => update('gpa', event.target.value === '' ? null : Number(event.target.value))} />
              </label>
              <label className="block text-xs font-semibold text-[#42503F] dark:text-[#C5CEC2]">
                GPA scale
                <select className={fieldClass} value={input.gpaScale} onChange={(event) => update('gpaScale', Number(event.target.value) as 4 | 5)}>
                  <option value="4">4.00</option>
                  <option value="5">5.00</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-[1fr_112px] gap-3">
              <label className="block text-xs font-semibold text-[#42503F] dark:text-[#C5CEC2]">
                English test
                <select className={fieldClass} value={input.englishTest} onChange={(event) => update('englishTest', event.target.value as FitLabInput['englishTest'])}>
                  <option value="not_taken">Not taken / not entered</option>
                  <option value="IELTS">IELTS</option>
                  <option value="TOEFL">TOEFL</option>
                  <option value="Duolingo">Duolingo English Test</option>
                </select>
              </label>
              <label className="block text-xs font-semibold text-[#42503F] dark:text-[#C5CEC2]">
                Overall score
                <input className={fieldClass} type="number" min="0" max={input.englishTest === 'IELTS' ? 9 : 120} step="0.5" inputMode="decimal" placeholder={input.englishTest === 'IELTS' ? '6.5' : '—'} value={input.englishScore ?? ''} onChange={(event) => update('englishScore', event.target.value === '' ? null : Number(event.target.value))} disabled={input.englishTest === 'not_taken'} />
              </label>
            </div>
            <p className="-mt-2 text-[11px] leading-5 text-[#6B7768] dark:text-[#9CA99A]">This case study uses an IELTS threshold. Other test scores remain unknown until a valid official equivalency rule is available.</p>

            <label className="block text-xs font-semibold text-[#42503F] dark:text-[#C5CEC2]">
              Age
              <input className={fieldClass} type="number" min="0" max="120" step="1" inputMode="numeric" placeholder="Enter age" value={input.age ?? ''} onChange={(event) => update('age', event.target.value === '' ? null : Number(event.target.value))} />
            </label>
          </div>

          <div className="mt-6 flex flex-col gap-2 border-t border-[#E7EBE3] pt-5 dark:border-[#26312A] sm:flex-row">
            <button type="button" onClick={fillExample} className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#101713] px-4 py-3 text-sm font-semibold text-[#C5F36A] hover:bg-[#1D2520] dark:bg-[#C5F36A] dark:text-[#101713] dark:hover:bg-[#B5E458]">
              Load example profile <ArrowRight className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => navigate('/docs')} className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#DDE3D8] px-4 py-3 text-sm font-semibold text-[#344235] hover:bg-[#F7F7F0] dark:border-[#344339] dark:text-[#D9E2D6] dark:hover:bg-[#1D2520]">
              Technical docs
            </button>
          </div>
          <p className="mt-4 flex items-start gap-2 text-[11px] leading-5 text-[#6B7768] dark:text-[#9CA99A]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
            All calculations run in this page’s browser state. Nothing is sent to the server or saved to an account.
          </p>
        </section>

        <section className="rounded-2xl border border-[#DDE3D8] bg-white p-5 shadow-sm dark:border-[#29362E] dark:bg-[#141B17] sm:p-6" aria-live="polite">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#668A38] dark:text-[#C5F36A]">02 / EXPLAINABLE RESULT</p>
              <h2 className="mt-1 font-display text-xl font-bold text-[#101713] dark:text-[#F7F7F0]">Rule-by-rule assessment</h2>
            </div>
            <span className={'rounded-full border px-3 py-1.5 text-[11px] font-bold ' + statusTone}>{statusLabel}</span>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-2">
            <div className="rounded-xl bg-[#F1F5ED] p-3 dark:bg-[#1C2A1E]">
              <p className="font-display text-2xl font-bold text-[#315D36] dark:text-[#C5F36A]">{result.metCount}</p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-[#60735D] dark:text-[#A9B5A6]">Met</p>
            </div>
            <div className="rounded-xl bg-[#FBF0EF] p-3 dark:bg-[#2B1B1A]">
              <p className="font-display text-2xl font-bold text-[#9B3E39] dark:text-[#F2B7B1]">{result.unmetCount}</p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-[#87625F] dark:text-[#D5A7A3]">Not met</p>
            </div>
            <div className="rounded-xl bg-[#FBF6E8] p-3 dark:bg-[#2B2618]">
              <p className="font-display text-2xl font-bold text-[#795C17] dark:text-[#F1D58A]">{result.unknownCount}</p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-[#86764D] dark:text-[#D9C995]">Unknown</p>
            </div>
          </div>

          <div className="mt-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#4B5948] dark:text-[#C5CEC2]">Sample criteria covered</p>
              <p className="font-mono text-xs font-bold text-[#101713] dark:text-[#C5F36A]">{result.coveragePercent}%</p>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#E8EDE5] dark:bg-[#26312A]">
              <div className="h-full rounded-full bg-[#86AE4E] transition-all" style={{ width: result.coveragePercent + '%' }} />
            </div>
            <p className="mt-2 text-[10px] text-[#758171] dark:text-[#98A595]">Coverage is the share of listed sample rules confirmed as met — not an admission or funding probability.</p>
          </div>

          <div className="mt-5 rounded-xl border border-[#E7EBE3] px-4 dark:border-[#26312A]">
            {result.criteria.map((item) => <CriterionRow key={item.id} item={item} />)}
          </div>

          <div className="mt-5 rounded-xl border border-[#DDE8D4] bg-[#F4F8EF] p-4 dark:border-[#344438] dark:bg-[#19251B]">
            <p className="flex items-center gap-2 text-xs font-bold text-[#345333] dark:text-[#C5F36A]"><Info className="h-4 w-4" /> Recommended next steps</p>
            <ul className="mt-3 space-y-2">
              {result.nextSteps.map((step) => <li key={step} className="flex gap-2 text-xs leading-5 text-[#52624D] dark:text-[#C1CEBC]"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#83A84A]" />{step}</li>)}
            </ul>
          </div>
        </section>
      </div>

      <section className="flex flex-col gap-3 rounded-xl border border-[#E1E7DD] bg-[#F7F9F4] p-4 text-xs leading-5 text-[#5E6B5B] dark:border-[#29362E] dark:bg-[#141B17] dark:text-[#A9B5A6] sm:flex-row sm:items-center">
        <Info className="h-5 w-5 shrink-0 text-[#739A43]" />
        <p><strong>Important:</strong> This is a fictional product demonstration, not a real scholarship search, a verified opportunity, or a prediction of admission/funding. Real decisions must use the provider’s current official criteria.</p>
      </section>
    </div>
  );
}
