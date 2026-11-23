import { useEffect, useRef, useState } from 'react';

interface StatItem {
  id: string;
  label: string;
  target: number;
  decimals?: number;
  suffix: string;
  context: string;
}

const ACHIEVEMENT_STATS: StatItem[] = [
  {
    id: 'projects',
    label: 'Projects Shipped',
    target: 48,
    suffix: '+',
    context: 'Mobile apps, 3D websites & SaaS',
  },
  {
    id: 'founders',
    label: 'Happy Founders',
    target: 32,
    suffix: '+',
    context: 'Across India, US & Europe',
  },
  {
    id: 'code',
    label: 'Lines of Code',
    target: 1.4,
    decimals: 1,
    suffix: 'M+',
    context: 'Production TypeScript, Swift & WebGL',
  },
  {
    id: 'startups',
    label: 'Startups Launched',
    target: 18,
    suffix: '',
    context: 'Built from zero to live revenue',
  },
];

export function FloatingStats() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [counts, setCounts] = useState<number[]>(() => ACHIEVEMENT_STATS.map(() => 0));

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setVisible(true);
      setCounts(ACHIEVEMENT_STATS.map((s) => s.target));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const durationMs = 1100;
    const start = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(elapsed / durationMs, 1);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - t, 3);

      setCounts(ACHIEVEMENT_STATS.map((item) => item.target * eased));

      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setCounts(ACHIEVEMENT_STATS.map((item) => item.target));
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [visible]);

  return (
    <section
      aria-label="RLV Nexus studio achievements"
      className="max-w-7xl mx-auto px-6 sm:px-10 -mt-6 mb-10 relative z-20 pointer-events-auto"
    >
      <div
        ref={containerRef}
        className={`rounded-2xl bg-[#131126]/92 border border-white/15 shadow-2xl px-6 py-7 sm:px-8 sm:py-8 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
        }`}
      >
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 divide-y-0 lg:divide-x lg:divide-white/10">
          {ACHIEVEMENT_STATS.map((stat, idx) => {
            const rawValue = counts[idx] ?? 0;
            const formatted =
              stat.decimals && stat.decimals > 0
                ? rawValue.toFixed(stat.decimals)
                : Math.round(rawValue).toString();

            return (
              <div
                key={stat.id}
                style={{ transitionDelay: `${idx * 75}ms` }}
                className={`lg:pl-8 first:lg:pl-0 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                }`}
              >
                <div className="font-mono tabular-nums text-3xl sm:text-4xl font-bold tracking-tight text-white">
                  {formatted}
                  <span className="text-[#9C9EF2]">{stat.suffix}</span>
                </div>
                <div className="mt-1.5 text-sm font-semibold text-white">{stat.label}</div>
                <div className="mt-0.5 text-xs text-white/60">{stat.context}</div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
