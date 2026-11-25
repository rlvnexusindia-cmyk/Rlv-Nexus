import { useMemo, useState } from 'react';
import { Calculator, Check, Clock, Layers, Sparkles } from 'lucide-react';
import { Tilt3DCard } from './Tilt3DCard';

export interface EstimatorSyncPayload {
  complexityLevel: number;
  complexityTitle: string;
  durationWeeks: number;
  budgetRangeText: string;
  currency: 'USD' | 'INR';
  recommendedWindow: string;
}

interface BuildEstimatorProps {
  selectedTrackCount: number;
  onApplyEstimate: (payload: EstimatorSyncPayload) => void;
  appliedEstimateText?: string | null;
}

interface ComplexityTier {
  level: number;
  title: string;
  subtitle: string;
  baseMinUsd: number;
  baseMaxUsd: number;
  deliverables: string[];
}

const COMPLEXITY_TIERS: ComplexityTier[] = [
  {
    level: 1,
    title: 'Essential Launch',
    subtitle: 'Focused landing pages, fast mobile layout & lead capture',
    baseMinUsd: 2600,
    baseMaxUsd: 3800,
    deliverables: [
      'Custom responsive UI & brand polish',
      'Lead capture / booking inquiry workflow',
      'Core speed tuning & technical Google SEO',
    ],
  },
  {
    level: 2,
    title: 'Growth Platform',
    subtitle: 'User accounts, CMS publishing & structured admin tools',
    baseMinUsd: 4400,
    baseMaxUsd: 6400,
    deliverables: [
      'OTP / Google auth & role permissions',
      'Admin control panel & analytics feed',
      'Automated email / WhatsApp webhooks',
    ],
  },
  {
    level: 3,
    title: '3D & Payments',
    subtitle: 'Interactive 3D web showcase or mobile commerce checkout',
    baseMinUsd: 6800,
    baseMaxUsd: 9800,
    deliverables: [
      'Interactive Three.js 3D viewer or mobile UI',
      'UPI / Razorpay / Stripe live checkout',
      'Real-time push alerts & order updates',
    ],
  },
  {
    level: 4,
    title: 'Full Startup Stack',
    subtitle: 'iOS + Android mobile app paired with web & cloud backend',
    baseMinUsd: 10500,
    baseMaxUsd: 15500,
    deliverables: [
      'Android + iPhone app (Play & App Store)',
      'Founder metrics dashboard & live sync',
      'Weekly Friday staging builds & QA suite',
    ],
  },
  {
    level: 5,
    title: 'Enterprise Suite',
    subtitle: 'Multi-role portals, custom APIs & scalable cloud platform',
    baseMinUsd: 16500,
    baseMaxUsd: 24500,
    deliverables: [
      'Multi-app ecosystem + custom REST/GraphQL',
      'Automated billing, exports & audit trails',
      'Dedicated SLA, load testing & full IP handoff',
    ],
  },
];

function roundToNearestHundred(value: number): number {
  return Math.round(value / 100) * 100;
}

function formatUsd(amount: number): string {
  return `$${amount.toLocaleString('en-US')}`;
}

function formatInr(usdAmount: number): string {
  // Clean studio conversion (~84 INR/USD) formatted in Lakhs for Indian founders
  const inr = usdAmount * 84;
  if (inr >= 100000) {
    return `₹${(inr / 100000).toFixed(1)}L`;
  }
  return `₹${Math.round(inr / 1000)}K`;
}

function resolveRecommendedWindow(weeks: number): string {
  if (weeks <= 4) return '2–4 Weeks (Rapid Landing / Prototype)';
  if (weeks <= 8) return '4–8 Weeks (MVP Sprint)';
  if (weeks <= 12) return '8–12 Weeks (Full App + Web Platform)';
  return 'Ongoing Product Partner';
}

export function BuildEstimator({
  selectedTrackCount,
  onApplyEstimate,
  appliedEstimateText,
}: BuildEstimatorProps) {
  const [complexity, setComplexity] = useState(3);
  const [durationWeeks, setDurationWeeks] = useState(6);
  const [currency, setCurrency] = useState<'USD' | 'INR'>('USD');
  const [justApplied, setJustApplied] = useState(false);

  const tier = COMPLEXITY_TIERS[complexity - 1] ?? COMPLEXITY_TIERS[2];

  const estimate = useMemo(() => {
    // Timeline factor: ultra-short rush windows add parallel engineering overhead;
    // extended multi-sprint windows scale scope steadily.
    let durationMultiplier = 1;
    let paceLabel = 'Balanced Studio Pace';
    let paceHint = 'Ideal weekly Friday demo cadence';

    if (durationWeeks <= 3) {
      durationMultiplier = 1.16;
      paceLabel = 'Rush Sprint Pace';
      paceHint = 'Parallel engineers assigned (+16% velocity)';
    } else if (durationWeeks <= 8) {
      durationMultiplier = 0.96 + (durationWeeks - 4) * 0.03;
      paceLabel = 'Optimal MVP Pace';
      paceHint = 'Balanced architecture & QA cycle';
    } else {
      durationMultiplier = 1.08 + (durationWeeks - 8) * 0.045;
      paceLabel = 'Deep Platform Pace';
      paceHint = 'Multi-phase rollout & scale hardening';
    }

    // Account for multi-track bundles when user picks >1 option on the right
    const trackFactor = selectedTrackCount > 1 ? 1 + (selectedTrackCount - 1) * 0.14 : 1;

    const minUsd = roundToNearestHundred(tier.baseMinUsd * durationMultiplier * trackFactor);
    const maxUsd = roundToNearestHundred(tier.baseMaxUsd * durationMultiplier * trackFactor);

    const formattedMin = currency === 'USD' ? formatUsd(minUsd) : formatInr(minUsd);
    const formattedMax = currency === 'USD' ? formatUsd(maxUsd) : formatInr(maxUsd);
    const rangeText = `${formattedMin} – ${formattedMax}`;

    // 40 / 30 / 30 Milestone breakdown using midpoint
    const midUsd = (minUsd + maxUsd) / 2;
    const formatMidSlice = (ratio: number) =>
      currency === 'USD'
        ? formatUsd(roundToNearestHundred(midUsd * ratio))
        : formatInr(midUsd * ratio);

    // Visual meter fill percentage (normalized between $2,500 and $38,000)
    const meterPercent = Math.min(Math.max(((midUsd - 2500) / 34000) * 100, 12), 100);

    return {
      minUsd,
      maxUsd,
      rangeText,
      paceLabel,
      paceHint,
      meterPercent,
      kickoffSlice: formatMidSlice(0.4),
      betaSlice: formatMidSlice(0.3),
      launchSlice: formatMidSlice(0.3),
      recommendedWindow: resolveRecommendedWindow(durationWeeks),
    };
  }, [tier, durationWeeks, selectedTrackCount, currency]);

  const handleApply = () => {
    onApplyEstimate({
      complexityLevel: tier.level,
      complexityTitle: tier.title,
      durationWeeks,
      budgetRangeText: estimate.rangeText,
      currency,
      recommendedWindow: estimate.recommendedWindow,
    });
    setJustApplied(true);
    window.setTimeout(() => setJustApplied(false), 1800);
  };

  return (
    <Tilt3DCard accentHex="#84D2C5" interactiveContent maxTilt={3}>
      <div className="p-5 sm:p-6 space-y-5">
        {/* Header + Currency Toggle */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#84D2C5]/15 border border-[#84D2C5]/35 flex items-center justify-center shrink-0">
              <Calculator className="w-4 h-4 text-[#84D2C5]" aria-hidden="true" />
            </div>
            <div>
              <div className="font-mono text-[11px] uppercase tracking-wider text-[#84D2C5]">
                Interactive Build Estimator
              </div>
              <p className="text-xs text-white/75 mt-0.5">
                Slide scope &amp; duration for a live fixed-milestone estimate
              </p>
            </div>
          </div>

          <div
            role="group"
            aria-label="Select estimate currency"
            className="inline-flex items-center p-0.5 rounded-lg bg-white/5 border border-white/15 shrink-0"
          >
            {(['USD', 'INR'] as const).map((unit) => {
              const active = currency === unit;
              return (
                <button
                  key={unit}
                  type="button"
                  onClick={() => setCurrency(unit)}
                  aria-pressed={active}
                  className={`px-2 py-1 text-[10px] font-mono font-semibold rounded-md transition-colors cursor-pointer ${
                    active ? 'bg-white text-[#131126]' : 'text-white/65 hover:text-white'
                  }`}
                >
                  {unit === 'USD' ? '$ USD' : '₹ INR'}
                </button>
              );
            })}
          </div>
        </div>

        {/* Real-Time Budget Range Readout */}
        <div className="p-4 rounded-xl bg-[#0D0B1E]/90 border border-white/15 space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-mono text-[10px] uppercase tracking-wider text-white/50">
              Estimated Budget Range
            </span>
            <span className="font-mono text-[11px] text-[#84D2C5]">{estimate.paceLabel}</span>
          </div>

          <div className="text-2xl sm:text-3xl font-bold tracking-tight text-white tabular-nums">
            {estimate.rangeText}
          </div>

          {/* Relative Scope Meter Bar */}
          <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300 ease-out"
              style={{
                width: `${estimate.meterPercent}%`,
                background: 'linear-gradient(90deg, #84D2C5 0%, #7DC3FA 60%, #9C9EF2 100%)',
              }}
            />
          </div>

          {/* 3-Milestone Breakdown */}
          <div className="grid grid-cols-3 gap-2 pt-1 text-[11px] font-mono">
            <div className="p-2 rounded-lg bg-white/[0.04] border border-white/10">
              <div className="text-white/45 text-[10px]">40% Kickoff</div>
              <div className="text-white font-semibold tabular-nums mt-0.5">
                {estimate.kickoffSlice}
              </div>
            </div>
            <div className="p-2 rounded-lg bg-white/[0.04] border border-white/10">
              <div className="text-white/45 text-[10px]">30% Beta</div>
              <div className="text-white font-semibold tabular-nums mt-0.5">
                {estimate.betaSlice}
              </div>
            </div>
            <div className="p-2 rounded-lg bg-white/[0.04] border border-white/10">
              <div className="text-white/45 text-[10px]">30% Launch</div>
              <div className="text-white font-semibold tabular-nums mt-0.5">
                {estimate.launchSlice}
              </div>
            </div>
          </div>
        </div>

        {/* Slider 1: Feature Complexity */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <label
              htmlFor="estimator-complexity"
              className="inline-flex items-center gap-1.5 font-medium text-white/85"
            >
              <Layers className="w-3.5 h-3.5 text-[#9C9EF2]" aria-hidden="true" />
              <span>Feature Complexity</span>
            </label>
            <span className="font-mono text-[11px] font-semibold text-[#9C9EF2] tabular-nums">
              L{tier.level} · {tier.title}
            </span>
          </div>

          <input
            id="estimator-complexity"
            type="range"
            min={1}
            max={5}
            step={1}
            value={complexity}
            onChange={(e) => setComplexity(parseInt(e.target.value, 10))}
            className="w-full accent-[#84D2C5] cursor-pointer"
          />

          <div className="flex justify-between text-[10px] font-mono text-white/45">
            {COMPLEXITY_TIERS.map((t) => (
              <button
                key={t.level}
                type="button"
                onClick={() => setComplexity(t.level)}
                className={`cursor-pointer transition-colors ${
                  complexity === t.level ? 'text-white font-semibold' : 'hover:text-white/80'
                }`}
              >
                L{t.level}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-white/70 leading-relaxed">{tier.subtitle}</p>
        </div>

        {/* Slider 2: Target Duration */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <label
              htmlFor="estimator-duration"
              className="inline-flex items-center gap-1.5 font-medium text-white/85"
            >
              <Clock className="w-3.5 h-3.5 text-[#7DC3FA]" aria-hidden="true" />
              <span>Target Duration</span>
            </label>
            <span className="font-mono text-[11px] font-semibold text-[#7DC3FA] tabular-nums">
              {durationWeeks} {durationWeeks === 1 ? 'Week' : 'Weeks'}
            </span>
          </div>

          <input
            id="estimator-duration"
            type="range"
            min={2}
            max={16}
            step={1}
            value={durationWeeks}
            onChange={(e) => setDurationWeeks(parseInt(e.target.value, 10))}
            className="w-full accent-[#7DC3FA] cursor-pointer"
          />

          <div className="flex items-center justify-between text-[10px] font-mono text-white/45">
            <span>2 Wks (Rapid)</span>
            <span className="text-white/60">{estimate.paceHint}</span>
            <span>16 Wks</span>
          </div>
        </div>

        {/* Deliverables Preview */}
        <div className="pt-3 border-t border-white/10 space-y-2">
          <div className="font-mono text-[10px] uppercase tracking-wider text-white/50">
            Included at Level {tier.level}
          </div>
          <ul className="space-y-1.5 text-xs text-white/80">
            {tier.deliverables.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-[#84D2C5] shrink-0" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Apply Estimate Action */}
        <div className="pt-2 flex flex-col gap-2">
          <button
            type="button"
            onClick={handleApply}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#131126] bg-[#84D2C5] hover:bg-[#9BE0D5] rounded-xl transition-colors duration-150 cursor-pointer"
          >
            {justApplied ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Synced to Project Brief</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Apply Estimate to Brief</span>
              </>
            )}
          </button>

          {appliedEstimateText && (
            <div className="text-center font-mono text-[10px] text-[#84D2C5]">
              Active in brief: {appliedEstimateText}
            </div>
          )}
        </div>
      </div>
    </Tilt3DCard>
  );
}
