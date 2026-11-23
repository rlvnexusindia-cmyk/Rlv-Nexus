import { ArrowDown } from 'lucide-react';

interface ScrollCueProps {
  label: string;
  onClick: () => void;
  className?: string;
}

export function ScrollCue({ label, onClick, className = '' }: ScrollCueProps) {
  return (
    <div className={`pointer-events-auto ${className}`}>
      <button
        type="button"
        onClick={onClick}
        className="group inline-flex items-center gap-3 text-xs font-mono tracking-wide text-white/70 hover:text-white transition-colors duration-150 py-1.5"
      >
        <span className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-white/25 group-hover:border-white/55 bg-[#131126]/70 transition-colors duration-150">
          <ArrowDown
            className="w-3.5 h-3.5 animate-scroll-float"
            strokeWidth={1.8}
            aria-hidden="true"
          />
        </span>
        <span className="whitespace-nowrap">{label}</span>
      </button>
    </div>
  );
}
