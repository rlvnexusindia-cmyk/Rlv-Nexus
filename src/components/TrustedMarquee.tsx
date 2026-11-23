import { ReactNode } from 'react';

interface PartnerLogo {
  id: string;
  name: string;
  accentColor: string;
  mark: ReactNode;
}

const PARTNER_LOGOS: PartnerLogo[] = [
  {
    id: 'findeck',
    name: 'FinDeck',
    accentColor: '#9C9EF2',
    mark: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3" y="4" width="12" height="12" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
        <rect x="9" y="8" width="12" height="12" rx="2.5" fill="currentColor" fillOpacity="0.28" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    ),
  },
  {
    id: 'veloce',
    name: 'Veloce Audio',
    accentColor: '#7DC3FA',
    mark: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="12" cy="12" r="3.5" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: 'parcelgrid',
    name: 'ParcelGrid',
    accentColor: '#F39A8B',
    mark: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M4 7.5L12 3L20 7.5V16.5L12 21L4 16.5V7.5Z" stroke="currentColor" strokeWidth="1.8" />
        <path d="M12 12L20 7.5M12 12V21M12 12L4 7.5" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
  },
  {
    id: 'forma',
    name: 'Forma Studio',
    accentColor: '#84D2C5',
    mark: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M5 5H19V10H10V19H5V5Z" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth="1.8" />
        <rect x="13" y="13" width="6" height="6" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    ),
  },
  {
    id: 'kaveri',
    name: 'Kaveri Labs',
    accentColor: '#A5A6F6',
    mark: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M6 4V20M18 4L10 12L18 20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 'northstar',
    name: 'Northstar Bio',
    accentColor: '#93D0FF',
    mark: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 3L14.6 9.4L21 12L14.6 14.6L12 21L9.4 14.6L3 12L9.4 9.4L12 3Z" stroke="currentColor" strokeWidth="1.7" />
      </svg>
    ),
  },
  {
    id: 'monolith',
    name: 'Monolith Works',
    accentColor: '#F7B0A3',
    mark: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="4" y="4" width="5" height="16" stroke="currentColor" strokeWidth="1.8" />
        <rect x="11" y="8" width="5" height="12" fill="currentColor" fillOpacity="0.28" stroke="currentColor" strokeWidth="1.8" />
        <rect x="18" y="12" width="2.5" height="8" fill="currentColor" />
      </svg>
    ),
  },
];

export function TrustedMarquee() {
  const repeatedLogos = [...PARTNER_LOGOS, ...PARTNER_LOGOS];

  return (
    <section
      aria-label="Trusted by partner companies"
      className="border-t border-b border-white/10 bg-[#121024]/75 py-8 pointer-events-auto"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-10 mb-5 flex items-center justify-between gap-4">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/55">
          Trusted by founders &amp; product teams
        </p>
        <span className="hidden sm:inline font-mono text-[11px] text-white/40">
          45+ shipped builds
        </span>
      </div>

      <div
        className="relative overflow-hidden"
        style={{
          maskImage:
            'linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)',
        }}
      >
        <div className="flex w-max items-center gap-12 sm:gap-16 animate-marquee hover:[animation-play-state:paused] px-6">
          {repeatedLogos.map((logo, idx) => (
            <div
              key={`${logo.id}-${idx}`}
              aria-hidden={idx >= PARTNER_LOGOS.length}
              className="inline-flex items-center gap-2.5 grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all duration-200 shrink-0 select-none"
              style={{ color: logo.accentColor }}
            >
              <span className="shrink-0">{logo.mark}</span>
              <span className="text-sm sm:text-base font-bold tracking-tight text-white/90 whitespace-nowrap">
                {logo.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
