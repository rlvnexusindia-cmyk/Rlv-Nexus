import { ColorThemeConfig } from '../data/rlvData';

interface ScrollProgressBarProps {
  progress: number;
  theme: ColorThemeConfig;
}

export function ScrollProgressBar({ progress, theme }: ScrollProgressBarProps) {
  const clamped = Math.min(Math.max(progress, 0), 1);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[3px] z-50 pointer-events-none bg-white/10"
    >
      <div
        className="h-full origin-left transition-colors duration-500 ease-out"
        style={{
          transform: `scaleX(${clamped})`,
          background: `linear-gradient(90deg, ${theme.primaryHex} 0%, ${theme.accentLightHex} 100%)`,
          boxShadow: `0 0 10px ${theme.accentLightHex}66`,
        }}
      />
    </div>
  );
}
