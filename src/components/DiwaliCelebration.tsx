import { useEffect, useRef } from 'react';
import { Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import {
  playCelebrationChime,
  playFireworkBurstSound,
  playSkyshotLaunchSound,
  unlockFireworksAudio,
} from '../utils/fireworksAudio';

interface DiwaliCelebrationProps {
  active: boolean;
  triggerKey: number;
  recipientName: string;
  buildSummary: string;
  muted: boolean;
  onToggleMute: () => void;
  onReplay: () => void;
  onClose: () => void;
}

interface SkyRocket {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  secondaryColor: string;
  style: 'chrysanthemum' | 'ring' | 'willow';
  size: number;
}

interface SparkParticle {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  color: string;
  alpha: number;
  decay: number;
  gravity: number;
  drag: number;
  radius: number;
  crackle?: boolean;
  sparklePhase: number;
}

const DIWALI_PALETTE = [
  ['#FFD166', '#FFF3B0'], // Festive Gold
  ['#F39A8B', '#FFD6CC'], // Vermilion Coral
  ['#9C9EF2', '#E0E2FF'], // Very Peri Glow
  ['#7DC3FA', '#D6EEFF'], // Sky Cyan
  ['#84D2C5', '#DDF9F4'], // Mint Emerald
  ['#FF6B9D', '#FFE0EC'], // Diwali Magenta
];

export function DiwaliCelebration({
  active,
  triggerKey,
  recipientName,
  buildSummary,
  muted,
  onToggleMute,
  onReplay,
  onClose,
}: DiwaliCelebrationProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mutedRef = useRef(muted);
  const onCloseRef = useRef(onClose);
  mutedRef.current = muted;
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const setCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    setCanvasSize();
    window.addEventListener('resize', setCanvasSize);

    const rockets: SkyRocket[] = [];
    const particles: SparkParticle[] = [];

    const spawnBurst = (
      bx: number,
      by: number,
      primaryColor: string,
      secondaryColor: string,
      style: SkyRocket['style'],
      scale = 1,
    ) => {
      playFireworkBurstSound(mutedRef.current, scale);

      const baseCount = reducedMotion ? 26 : style === 'ring' ? 96 : 115;
      for (let i = 0; i < baseCount; i++) {
        const angle =
          style === 'ring'
            ? (i / baseCount) * Math.PI * 2
            : Math.random() * Math.PI * 2;
        const speedBase =
          style === 'ring'
            ? (i % 2 === 0 ? 7.2 : 4.3)
            : 2.2 + Math.random() * 7.6;
        const speed = speedBase * scale * (reducedMotion ? 0.65 : 1);

        particles.push({
          x: bx,
          y: by,
          prevX: bx,
          prevY: by,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (style === 'willow' ? 0.6 : 0),
          color: i % 3 === 0 ? secondaryColor : primaryColor,
          alpha: 1,
          decay:
            style === 'willow'
              ? 0.0085 + Math.random() * 0.006
              : 0.012 + Math.random() * 0.01,
          gravity: style === 'willow' ? 0.095 : 0.068,
          drag: style === 'willow' ? 0.968 : 0.962,
          radius: style === 'ring' ? 2.4 : 1.7 + Math.random() * 1.9,
          crackle: style === 'chrysanthemum' && i % 9 === 0,
          sparklePhase: Math.random() * Math.PI * 2,
        });
      }

      // Inner golden Diwali core flash sparks
      const coreCount = reducedMotion ? 10 : 28;
      for (let i = 0; i < coreCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (1.0 + Math.random() * 2.8) * scale;
        particles.push({
          x: bx,
          y: by,
          prevX: bx,
          prevY: by,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: '#FFF6D6',
          alpha: 1,
          decay: 0.022 + Math.random() * 0.014,
          gravity: 0.04,
          drag: 0.94,
          radius: 2.0,
          sparklePhase: Math.random() * Math.PI * 2,
        });
      }
    };

    const launchSkyshot = (
      xRatio?: number,
      targetYRatio?: number,
      styleOverride?: SkyRocket['style'],
      size = 1.05,
    ) => {
      const startX = width * (xRatio ?? 0.16 + Math.random() * 0.68);
      const startY = height + 12;
      const targetY = height * (targetYRatio ?? 0.18 + Math.random() * 0.3);
      const [primary, secondary] =
        DIWALI_PALETTE[Math.floor(Math.random() * DIWALI_PALETTE.length)];
      const styles: SkyRocket['style'][] = ['chrysanthemum', 'ring', 'willow'];
      const style = styleOverride ?? styles[Math.floor(Math.random() * styles.length)];

      playSkyshotLaunchSound(mutedRef.current);

      rockets.push({
        x: startX,
        y: startY,
        prevX: startX,
        prevY: startY,
        vx: (Math.random() - 0.5) * 2.4,
        vy: -(11.5 + Math.random() * 4.5) * Math.max(height / 760, 0.85),
        targetY,
        color: primary,
        secondaryColor: secondary,
        style,
        size,
      });
    };

    // Opening celebratory chime + instant fireworks choreography
    playCelebrationChime(mutedRef.current);

    if (reducedMotion) {
      spawnBurst(width * 0.5, height * 0.32, '#FFD166', '#FFF3B0', 'ring', 1.0);
    } else {
      // Immediate twin opening bursts + skyshot barrage
      spawnBurst(width * 0.32, height * 0.28, '#FFD166', '#FFF3B0', 'chrysanthemum', 1.15);
      spawnBurst(width * 0.68, height * 0.32, '#F39A8B', '#FFD6CC', 'ring', 1.1);
      launchSkyshot(0.5, 0.22, 'willow', 1.25);
    }

    const launchTimers: number[] = [];
    if (!reducedMotion) {
      const schedule: Array<{ delay: number; x: number; y: number; size: number }> = [
        { delay: 320, x: 0.24, y: 0.25, size: 1.1 },
        { delay: 680, x: 0.76, y: 0.24, size: 1.15 },
        { delay: 1120, x: 0.42, y: 0.2, size: 1.25 },
        { delay: 1580, x: 0.62, y: 0.29, size: 1.15 },
        { delay: 2050, x: 0.2, y: 0.31, size: 1.1 },
        { delay: 2520, x: 0.82, y: 0.27, size: 1.15 },
        { delay: 3000, x: 0.48, y: 0.22, size: 1.3 },
        { delay: 3420, x: 0.33, y: 0.26, size: 1.2 },
        { delay: 3680, x: 0.68, y: 0.25, size: 1.25 },
      ];
      schedule.forEach((shot) => {
        const id = window.setTimeout(() => {
          launchSkyshot(shot.x, shot.y, undefined, shot.size);
        }, shot.delay);
        launchTimers.push(id);
      });
    }

    const startTime = performance.now();
    const maxDurationMs = reducedMotion ? 2600 : 6800;
    let rafId = 0;

    const frame = (now: number) => {
      const elapsed = now - startTime;

      // Clear previous frame cleanly with transparent composite (no dark mud over WebGL background)
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
      ctx.fillRect(0, 0, width, height);

      ctx.globalCompositeOperation = 'lighter';

      // Update & draw ascending skyshot rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.prevX = r.x;
        r.prevY = r.y;
        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.14; // gravity slows ascent smoothly

        // Glowing golden rocket streak
        ctx.beginPath();
        ctx.moveTo(r.prevX, r.prevY);
        ctx.lineTo(r.x, r.y);
        ctx.strokeStyle = '#FFD166';
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Trailing ember sparks from rocket tail
        for (let t = 0; t < 2; t++) {
          particles.push({
            x: r.x + (Math.random() - 0.5) * 3,
            y: r.y + 4,
            prevX: r.x,
            prevY: r.y,
            vx: (Math.random() - 0.5) * 1.1,
            vy: 1.2 + Math.random() * 1.6,
            color: t === 0 ? '#FFD166' : '#FF9E64',
            alpha: 0.9,
            decay: 0.055,
            gravity: 0.05,
            drag: 0.94,
            radius: 1.6,
            sparklePhase: 0,
          });
        }

        // Explode at apex or target altitude
        if (r.y <= r.targetY || r.vy >= -1.2) {
          spawnBurst(r.x, r.y, r.color, r.secondaryColor, r.style, r.size);
          rockets.splice(i, 1);
        }
      }

      // Update & draw firework particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.prevX = p.x;
        p.prevY = p.y;
        p.vx *= p.drag;
        p.vy *= p.drag;
        p.vy += p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;

        if (p.alpha <= 0.02) {
          // Occasional late secondary Diwali crackle mini-pop
          if (p.crackle && !reducedMotion && Math.random() < 0.55) {
            for (let c = 0; c < 4; c++) {
              const ca = Math.random() * Math.PI * 2;
              const cs = 1.2 + Math.random() * 1.8;
              particles.push({
                x: p.x,
                y: p.y,
                prevX: p.x,
                prevY: p.y,
                vx: Math.cos(ca) * cs,
                vy: Math.sin(ca) * cs,
                color: '#FFF6D6',
                alpha: 0.9,
                decay: 0.06,
                gravity: 0.05,
                drag: 0.92,
                radius: 1.5,
                sparklePhase: 0,
              });
            }
          }
          particles.splice(i, 1);
          continue;
        }

        const shimmer = 0.72 + 0.28 * Math.sin(elapsed * 0.025 + p.sparklePhase);
        ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha * shimmer));

        ctx.beginPath();
        ctx.moveTo(p.prevX, p.prevY);
        ctx.lineTo(p.x, p.y);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.radius;
        ctx.lineCap = 'round';
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 0.7, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';

      if (elapsed < maxDurationMs || rockets.length > 0 || particles.length > 0) {
        if (elapsed < maxDurationMs + 1200) {
          rafId = requestAnimationFrame(frame);
        } else {
          onCloseRef.current();
        }
      } else {
        onCloseRef.current();
      }
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      launchTimers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener('resize', setCanvasSize);
    };
  }, [active, triggerKey]);

  if (!active) return null;

  return (
    <>
      {/* Full-Viewport Diwali Skyshot Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 z-50 pointer-events-none"
      />

      {/* Celebratory Congratulations Banner */}
      <div
        role="status"
        aria-live="polite"
        className="fixed top-20 left-1/2 -translate-x-1/2 z-[51] w-[min(620px,92vw)] pointer-events-auto"
      >
        <div className="rounded-2xl bg-[#131126]/95 border border-[#FFD166]/65 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.88),0_0_40px_rgba(255,209,102,0.22)] px-5 py-4 sm:px-6 sm:py-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-[#FFD166]/15 border border-[#FFD166]/50 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 text-[#FFD166]" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#FFD166] font-semibold">
                  Congratulations · Project Brief Submitted
                </div>
                <h3 className="mt-1 text-lg sm:text-xl font-extrabold text-white tracking-tight">
                  Congratulations, {recipientName}!
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-white/80 leading-relaxed">
                  Your <span className="text-white font-semibold">{buildSummary}</span> brief is locked
                  in. RLV Nexus will reply within 24 hours.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close celebration overlay"
              className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/15 border border-white/15 flex items-center justify-center text-white/75 hover:text-white shrink-0 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  unlockFireworksAudio();
                  onToggleMute();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-medium text-white/85 transition-colors cursor-pointer"
              >
                {muted ? (
                  <>
                    <VolumeX className="w-3.5 h-3.5 text-[#F39A8B]" aria-hidden="true" />
                    <span>Sound Off</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-[#FFD166]" aria-hidden="true" />
                    <span>Sound On</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  unlockFireworksAudio();
                  onReplay();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFD166]/15 hover:bg-[#FFD166]/25 border border-[#FFD166]/45 text-xs font-semibold text-[#FFD166] transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Replay Skyshots</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg bg-white text-[#131126] hover:bg-white/90 text-xs font-semibold transition-colors cursor-pointer"
            >
              Continue to Brief
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
