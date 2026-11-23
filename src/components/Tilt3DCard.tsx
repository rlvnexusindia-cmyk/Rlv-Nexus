import { ReactNode, useEffect, useRef, useState } from 'react';

interface Tilt3DCardProps {
  children: ReactNode;
  accentHex?: string;
  className?: string;
  maxTilt?: number;
  onClick?: () => void;
  asButton?: boolean;
  isActive?: boolean;
  interactiveContent?: boolean;
}

type ClickAnimPhase = 'idle' | 'press' | 'pop';

export function Tilt3DCard({
  children,
  accentHex = '#9C9EF2',
  className = '',
  maxTilt = 9,
  onClick,
  asButton = false,
  isActive = false,
  interactiveContent = false,
}: Tilt3DCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);

  const [tilt, setTilt] = useState({
    rotateX: 0,
    rotateY: 0,
    nx: 0,
    ny: 0,
    originX: 50,
    originY: 50,
    glowX: 50,
    glowY: 30,
    hovered: false,
  });
  const [clickPhase, setClickPhase] = useState<ClickAnimPhase>('idle');
  const [burstKey, setBurstKey] = useState(0);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const nx = (px - 0.5) * 2; // -1 to +1
    const ny = (py - 0.5) * 2; // -1 to +1

    const rotateY = nx * maxTilt;
    const rotateX = -ny * maxTilt;

    // Shift perspective-origin dynamically across the 3D box on hover (22%..78%)
    const originX = Math.round(50 + nx * 28);
    const originY = Math.round(50 + ny * 28);

    setTilt({
      rotateX,
      rotateY,
      nx,
      ny,
      originX,
      originY,
      glowX: Math.round(px * 100),
      glowY: Math.round(py * 100),
      hovered: true,
    });
  };

  const handlePointerLeave = () => {
    setTilt({
      rotateX: 0,
      rotateY: 0,
      nx: 0,
      ny: 0,
      originX: 50,
      originY: 50,
      glowX: 50,
      glowY: 30,
      hovered: false,
    });
  };

  const trigger3DClick = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setBurstKey((k) => k + 1);

    if (reduced) {
      onClick?.();
      return;
    }

    clearTimers();
    setClickPhase('press');

    const t1 = window.setTimeout(() => {
      setClickPhase('pop');
      onClick?.();
    }, 115);

    const t2 = window.setTimeout(() => {
      setClickPhase('idle');
    }, 440);

    timersRef.current.push(t1, t2);
  };

  // Compute physical 3D box transform across idle, hover, press, and pop states
  let rotX = interactiveContent ? 0 : tilt.hovered ? tilt.rotateX : 2.8;
  let rotY = interactiveContent ? 0 : tilt.hovered ? tilt.rotateY : -2.8;
  let tz = interactiveContent ? 0 : tilt.hovered ? 18 : 6;
  let scale = 1;

  if (!interactiveContent) {
    if (clickPhase === 'press') {
      rotX = -10;
      rotY = 10;
      tz = -18;
      scale = 0.96;
    } else if (clickPhase === 'pop') {
      rotX = 7;
      rotY = -11;
      tz = 40;
      scale = 1.03;
    }
  }

  // Shift perspective-origin dynamically on hover to emphasize physical 3D depth separation
  const stageStyle: React.CSSProperties = {
    perspective: '1200px',
    perspectiveOrigin: tilt.hovered ? `${tilt.originX}% ${tilt.originY}%` : '50% 50%',
    transition: 'perspective-origin 200ms ease-out',
  };

  const boxPivotStyle: React.CSSProperties = {
    transformStyle: 'preserve-3d',
    transform: interactiveContent
      ? 'translateZ(0)'
      : `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateZ(${tz}px) scale(${scale})`,
    transition:
      clickPhase === 'press'
        ? 'transform 110ms cubic-bezier(0.2, 0.8, 0.4, 1)'
        : clickPhase === 'pop'
          ? 'transform 280ms cubic-bezier(0.34, 1.56, 0.64, 1)'
          : tilt.hovered
            ? 'transform 110ms ease-out'
            : 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)',
    ['--tilt-nx' as string]: tilt.hovered ? tilt.nx.toFixed(3) : '0',
    ['--tilt-ny' as string]: tilt.hovered ? tilt.ny.toFixed(3) : '0',
  };

  // Separate front and back planes along Z so perspective-origin reveals true box thickness
  const backPlaneStyle: React.CSSProperties = {
    transform: tilt.hovered
      ? 'translate3d(12px, 12px, -28px)'
      : 'translate3d(10px, 10px, -22px)',
    borderColor: `${accentHex}5E`,
    boxShadow: '0 26px 48px -14px rgba(5, 4, 14, 0.92)',
    transition: 'transform 220ms ease-out',
  };

  const midWallStyle: React.CSSProperties = {
    transform: tilt.hovered
      ? 'translate3d(6px, 6px, -14px)'
      : 'translate3d(5px, 5px, -11px)',
    borderColor: `${accentHex}42`,
    transition: 'transform 220ms ease-out',
  };

  const frontBorderShadow =
    clickPhase === 'pop' || isActive
      ? `0 28px 54px -16px rgba(6, 5, 18, 0.92), 0 0 0 1.5px ${accentHex}AA, inset 0 1px 0 rgba(255,255,255,0.28)`
      : tilt.hovered
        ? `0 24px 46px -16px rgba(6, 5, 18, 0.88), 0 0 0 1px ${accentHex}70, inset 0 1px 0 rgba(255,255,255,0.24)`
        : `0 14px 30px -14px rgba(6, 5, 18, 0.72), inset 0 1px 0 rgba(255,255,255,0.14)`;

  const frontPlaneStyle: React.CSSProperties = interactiveContent
    ? {
        transformStyle: 'flat',
        boxShadow: frontBorderShadow,
        transition: 'box-shadow 200ms ease-out',
      }
    : {
        transformStyle: 'preserve-3d',
        transform: tilt.hovered ? 'translateZ(14px)' : 'translateZ(4px)',
        boxShadow: frontBorderShadow,
        transition: 'transform 220ms ease-out, box-shadow 200ms ease-out',
      };

  // Parallax motion on the inner content relative to the front 3D face plate
  const parallaxFactor = interactiveContent ? 0 : Math.min(maxTilt * 0.55, 5);
  const innerContentParallaxStyle: React.CSSProperties = interactiveContent
    ? {}
    : {
        transformStyle: 'preserve-3d',
        transform: tilt.hovered
          ? `translate3d(${(tilt.nx * parallaxFactor).toFixed(2)}px, ${(tilt.ny * parallaxFactor).toFixed(2)}px, 16px)`
          : 'translate3d(0px, 0px, 0px)',
        transition: tilt.hovered
          ? 'transform 130ms ease-out'
          : 'transform 480ms cubic-bezier(0.22, 1, 0.36, 1)',
      };

  const glintStyle: React.CSSProperties = {
    background: `radial-gradient(circle 300px at ${tilt.glowX}% ${tilt.glowY}%, ${accentHex}38 0%, transparent 72%)`,
    opacity: clickPhase === 'pop' ? 1 : tilt.hovered ? 0.92 : 0,
    transition: 'opacity 200ms ease-out',
  };

  const boxVisual = (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={stageStyle}
      className="h-full pr-3 pb-3"
    >
      <div style={boxPivotStyle} className="group relative h-full">
        {/* Physical 3D Box BACK Housing Plane */}
        <div
          data-box-layer="back"
          aria-hidden="true"
          style={backPlaneStyle}
          className="pointer-events-none absolute inset-0 rounded-2xl bg-[#090715] border"
        />

        {/* Physical 3D Box MID Extruded Wall Slab */}
        <div
          aria-hidden="true"
          style={midWallStyle}
          className="pointer-events-none absolute inset-0 rounded-2xl bg-[#0F0C22] border"
        />

        {/* Click-triggered 3D Energy Ripple Burst */}
        {burstKey > 0 && (
          <div
            key={burstKey}
            aria-hidden="true"
            style={{
              borderColor: accentHex,
              boxShadow: `0 0 28px ${accentHex}99`,
            }}
            className="pointer-events-none absolute inset-0 rounded-2xl border-2 animate-box-burst z-30"
          />
        )}

        {/* Physical 3D Box FRONT Face Plate */}
        <div
          data-box-layer="front"
          style={frontPlaneStyle}
          className={`relative h-full rounded-2xl bg-[#14122B]/96 border border-white/20 ${className}`}
        >
          {/* Non-blocking Clipped Specular Lighting & Rim Overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden z-10"
          >
            <div
              style={glintStyle}
              className="pointer-events-none absolute inset-0"
            />
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-px"
              style={{
                background: `linear-gradient(90deg, transparent 0%, ${accentHex}BB 50%, transparent 100%)`,
              }}
            />
          </div>

          {/* Inner Content Container (z-20 above glint for 100% reliable pointer hit-testing) */}
          <div style={innerContentParallaxStyle} className="relative z-20 h-full">
            {children}
          </div>
        </div>
      </div>
    </div>
  );

  if (asButton && onClick) {
    return (
      <button
        type="button"
        onClick={trigger3DClick}
        aria-expanded={isActive ? true : undefined}
        className="text-left w-full h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded-2xl cursor-pointer"
      >
        {boxVisual}
      </button>
    );
  }

  if (onClick) {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={trigger3DClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            trigger3DClick();
          }
        }}
        aria-expanded={isActive}
        className="text-left w-full h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded-2xl cursor-pointer"
      >
        {boxVisual}
      </div>
    );
  }

  return boxVisual;
}
