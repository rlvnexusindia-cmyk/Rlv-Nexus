import { useRef, useState } from 'react';
import {
  ArrowUpRight,
  Box,
  Compass,
  Globe,
  Mail,
  Rocket,
  RotateCw,
  Smartphone,
} from 'lucide-react';
import { FOUNDER_PROFILE, FounderPillar } from '../data/rlvData';
import { Tilt3DCard } from './Tilt3DCard';
import { ScrollCue } from './ScrollCue';

interface FounderSectionProps {
  sectionRef?: (el: HTMLElement | null) => void;
  onStartBuildWithFounder: () => void;
  onNextSection?: () => void;
}

function renderPillarIcon(id: FounderPillar['id']) {
  switch (id) {
    case 'mobile':
      return <Smartphone className="w-4 h-4 text-[#9C9EF2]" aria-hidden="true" />;
    case 'webgl':
      return <Globe className="w-4 h-4 text-[#7DC3FA]" aria-hidden="true" />;
    case 'startup':
      return <Rocket className="w-4 h-4 text-[#F39A8B]" aria-hidden="true" />;
  }
}

export function FounderSection({
  sectionRef,
  onStartBuildWithFounder,
  onNextSection,
}: FounderSectionProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [portraitPopped, setPortraitPopped] = useState(false);
  const [activePillarIndex, setActivePillarIndex] = useState(0);

  const activePillar = FOUNDER_PROFILE.pillars[activePillarIndex];

  // Interactive 3D Nexus Cube rotation state (drag-to-spin + pillar snap)
  const [cubeRotation, setCubeRotation] = useState<{ x: number; y: number }>(
    activePillar.cubeRotation,
  );
  const [isDraggingCube, setIsDraggingCube] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; rotX: number; rotY: number } | null>(null);

  const handleSelectPillar = (idx: number) => {
    setActivePillarIndex(idx);
    const pillar = FOUNDER_PROFILE.pillars[idx];
    if (pillar) {
      setCubeRotation(pillar.cubeRotation);
    }
  };

  const handlePortraitBoxClick = () => {
    setPortraitPopped((prev) => !prev);
    const nextIdx = (activePillarIndex + 1) % FOUNDER_PROFILE.pillars.length;
    handleSelectPillar(nextIdx);
  };

  const handleCubePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDraggingCube(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      rotX: cubeRotation.x,
      rotY: cubeRotation.y,
    };
  };

  const handleCubePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingCube || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setCubeRotation({
      x: Math.max(-65, Math.min(65, dragStartRef.current.rotX - dy * 0.65)),
      y: dragStartRef.current.rotY + dx * 0.75,
    });
  };

  const handleCubePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingCube) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDraggingCube(false);
    dragStartRef.current = null;
  };

  const cubeHalf = 36; // 72px 3D interactive studio cube

  return (
    <section
      id="founder"
      ref={sectionRef}
      className="max-w-7xl mx-auto px-6 sm:px-10 py-16 lg:py-24"
    >
      <div className="max-w-5xl pointer-events-auto">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#9C9EF2]">
          Founder · Studio Leadership
        </p>

        <div className="mt-3 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.08] text-white">
              Meet {FOUNDER_PROFILE.name}
            </h2>
            <p className="mt-2 font-mono text-xs sm:text-sm text-white/70">
              {FOUNDER_PROFILE.role} · {FOUNDER_PROFILE.studio} · {FOUNDER_PROFILE.location}
            </p>
          </div>

          <a
            href={`mailto:${FOUNDER_PROFILE.email}?subject=${encodeURIComponent(
              'Direct Founder Intro — RLV Nexus Build',
            )}`}
            className="inline-flex items-center gap-2 text-xs font-mono text-white/80 hover:text-white transition-colors duration-150 self-start lg:self-auto"
          >
            <Mail className="w-3.5 h-3.5 text-[#9C9EF2]" aria-hidden="true" />
            <span>{FOUNDER_PROFILE.email}</span>
            <ArrowUpRight className="w-3.5 h-3.5 opacity-70" aria-hidden="true" />
          </a>
        </div>

        {/* Asymmetric 12-Column Physical 3D Founder Layout */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
          {/* Left Column: Physical 3D Founder Portrait Box */}
          <div className="lg:col-span-5">
            <Tilt3DCard
              accentHex={activePillar.accentHex}
              maxTilt={9}
              asButton
              isActive={portraitPopped}
              onClick={handlePortraitBoxClick}
            >
              <div className="flex flex-col h-full">
                {/* 3D Parallax Portrait Stage */}
                <div className="relative h-80 sm:h-96 lg:h-[390px] bg-[#0B0A18] overflow-hidden rounded-t-2xl">
                  {!imgFailed ? (
                    <img
                      src={FOUNDER_PROFILE.image}
                      alt={FOUNDER_PROFILE.imageAlt}
                      referrerPolicy="no-referrer"
                      onError={() => setImgFailed(true)}
                      className="w-full h-full object-cover object-[50%_20%] tilt-parallax-media"
                    />
                  ) : (
                    <div
                      className="w-full h-full flex flex-col items-center justify-center gap-3 p-6 text-center tilt-parallax-media"
                      style={{
                        background:
                          'radial-gradient(circle at 30% 25%, rgba(156,158,242,0.28), rgba(13,12,26,0.96) 72%)',
                      }}
                    >
                      <div className="w-20 h-20 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center font-bold text-2xl tracking-wider text-white">
                        LV
                      </div>
                      <div className="font-mono text-xs text-white/75">
                        {FOUNDER_PROFILE.name} · {FOUNDER_PROFILE.studio}
                      </div>
                    </div>
                  )}

                  {/* Editorial Gradient Scrim */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#14122B] via-[#14122B]/65 to-transparent"
                  />

                  {/* Subtle Top Wireframe Coordinate Tag (Plain Text, No Pill Enclosure) */}
                  <div className="absolute top-3.5 left-4 right-4 flex items-center justify-between text-[11px] font-mono text-white/85">
                    <span>RLV NEXUS · FOUNDER</span>
                    <span className="inline-flex items-center gap-1 text-white/75">
                      <Box className="w-3.5 h-3.5" style={{ color: activePillar.accentHex }} aria-hidden="true" />
                      <span>3D Box · Click</span>
                    </span>
                  </div>

                  {/* Floating Parallax Caption Layer */}
                  <div className="absolute inset-x-5 bottom-4 tilt-parallax-caption">
                    <div className="text-xl font-bold text-white tracking-tight">
                      {FOUNDER_PROFILE.name}
                    </div>
                    <div className="mt-0.5 font-mono text-[11px] text-white/80">
                      Founder &amp; Architect · {FOUNDER_PROFILE.studio}
                    </div>
                  </div>
                </div>

                {/* Compact Studio Ledger Footer inside Front Face */}
                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4 border-t border-white/10">
                  <div className="grid grid-cols-3 gap-3">
                    {FOUNDER_PROFILE.highlights.map((item) => (
                      <div key={item.label} className="space-y-0.5">
                        <div className="font-mono text-[10px] uppercase tracking-wider text-white/50">
                          {item.label}
                        </div>
                        <div className="text-xs font-semibold text-white leading-snug">
                          {item.value}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3 text-[11px] font-mono text-white/70">
                    <span>Click portrait box to cycle 3D pillars</span>
                    <span
                      className="font-semibold"
                      style={{ color: activePillar.accentHex }}
                    >
                      {activePillar.step} / 03
                    </span>
                  </div>
                </div>
              </div>
            </Tilt3DCard>
          </div>

          {/* Right Column: Interactive 3D Studio Cube + Founder Vision & Pillars */}
          <div className="lg:col-span-7">
            <Tilt3DCard accentHex={activePillar.accentHex} interactiveContent maxTilt={4}>
              <div className="p-6 sm:p-8 h-full flex flex-col justify-between gap-6">
                {/* Top Split: Headline + Live Draggable 3D Nexus Cube */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
                  <div className="space-y-3 flex-1">
                    <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#9C9EF2]">
                      <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Why We Build Differently</span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white leading-snug">
                      {FOUNDER_PROFILE.headline}
                    </h3>
                    <p className="text-sm leading-relaxed text-white/80">
                      {FOUNDER_PROFILE.bio}
                    </p>
                  </div>

                  {/* Interactive Drag-to-Rotate 3D Nexus Polyhedral Cube */}
                  <div className="shrink-0 flex sm:flex-col items-center gap-3 self-start">
                    <div
                      role="region"
                      aria-label="Interactive 3D RLV Nexus founder cube — drag to rotate"
                      onPointerDown={handleCubePointerDown}
                      onPointerMove={handleCubePointerMove}
                      onPointerUp={handleCubePointerEnd}
                      onPointerCancel={handleCubePointerEnd}
                      style={{ perspective: '420px', touchAction: 'none' }}
                      className={`w-28 h-28 rounded-2xl bg-[#0D0B1D] border border-white/15 flex items-center justify-center select-none ${
                        isDraggingCube ? 'cursor-grabbing' : 'cursor-grab'
                      }`}
                    >
                      <div
                        style={{
                          width: `${cubeHalf * 2}px`,
                          height: `${cubeHalf * 2}px`,
                          transformStyle: 'preserve-3d',
                          transform: `rotateX(${cubeRotation.x}deg) rotateY(${cubeRotation.y}deg)`,
                          transition: isDraggingCube
                            ? 'none'
                            : 'transform 560ms cubic-bezier(0.22, 1, 0.36, 1)',
                        }}
                        className="relative"
                      >
                        {/* Front Face */}
                        <div
                          style={{
                            transform: `rotateY(0deg) translateZ(${cubeHalf}px)`,
                            borderColor: `${activePillar.accentHex}AA`,
                          }}
                          className="absolute inset-0 rounded-lg border bg-[#1B173D]/85 flex flex-col items-center justify-center text-center"
                        >
                          <span className="font-mono text-[9px] text-white/60">RLV</span>
                          <span className="text-xs font-bold tracking-wider text-white">
                            NEXUS
                          </span>
                        </div>
                        {/* Back Face */}
                        <div
                          style={{
                            transform: `rotateY(180deg) translateZ(${cubeHalf}px)`,
                            borderColor: `${activePillar.accentHex}70`,
                          }}
                          className="absolute inset-0 rounded-lg border bg-[#14122B]/85 flex items-center justify-center font-mono text-[10px] text-white/85"
                        >
                          0 → 1
                        </div>
                        {/* Right Face */}
                        <div
                          style={{
                            transform: `rotateY(90deg) translateZ(${cubeHalf}px)`,
                            borderColor: `${activePillar.accentHex}85`,
                          }}
                          className="absolute inset-0 rounded-lg border bg-[#161436]/85 flex items-center justify-center font-mono text-[10px] text-[#7DC3FA]"
                        >
                          3D WEB
                        </div>
                        {/* Left Face */}
                        <div
                          style={{
                            transform: `rotateY(-90deg) translateZ(${cubeHalf}px)`,
                            borderColor: `${activePillar.accentHex}85`,
                          }}
                          className="absolute inset-0 rounded-lg border bg-[#161436]/85 flex items-center justify-center font-mono text-[10px] text-[#9C9EF2]"
                        >
                          APPS
                        </div>
                        {/* Top Face */}
                        <div
                          style={{
                            transform: `rotateX(90deg) translateZ(${cubeHalf}px)`,
                            borderColor: `${activePillar.accentHex}85`,
                          }}
                          className="absolute inset-0 rounded-lg border bg-[#1E1A42]/85 flex items-center justify-center font-mono text-[10px] text-[#F39A8B]"
                        >
                          MVP
                        </div>
                        {/* Bottom Face */}
                        <div
                          style={{
                            transform: `rotateX(-90deg) translateZ(${cubeHalf}px)`,
                            borderColor: `${activePillar.accentHex}60`,
                          }}
                          className="absolute inset-0 rounded-lg border bg-[#0E0C22]/90 flex items-center justify-center font-mono text-[9px] text-white/75"
                        >
                          INDIA
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 font-mono text-[10px] text-white/55">
                      <RotateCw className="w-3 h-3" aria-hidden="true" />
                      <span>Drag 3D Cube</span>
                    </div>
                  </div>
                </div>

                {/* Interactive 3-Pillar Tabs Rotating the 3D Cube */}
                <div className="space-y-3 pt-2 border-t border-white/10">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-white/55">
                      Founder Architecture Pillars
                    </span>
                    <span
                      className="font-mono text-[11px] font-medium"
                      style={{ color: activePillar.accentHex }}
                    >
                      {activePillar.metric}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {FOUNDER_PROFILE.pillars.map((pillar, idx) => {
                      const selected = idx === activePillarIndex;
                      return (
                        <button
                          key={pillar.id}
                          type="button"
                          onClick={() => handleSelectPillar(idx)}
                          aria-pressed={selected}
                          className={`text-left p-3 rounded-xl border transition-colors duration-150 ${
                            selected
                              ? 'bg-white/12 border-white/40 text-white'
                              : 'bg-white/[0.03] border-white/10 text-white/70 hover:bg-white/[0.07] hover:text-white'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[10px] text-white/55 tabular-nums">
                              {pillar.step}
                            </span>
                            {renderPillarIcon(pillar.id)}
                          </div>
                          <div className="mt-1.5 text-xs font-bold leading-snug">
                            {pillar.title}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10">
                    <p className="text-xs sm:text-sm leading-relaxed text-white/85">
                      {activePillar.summary}
                    </p>
                  </div>
                </div>

                {/* Founder Statement & Direct Action Row */}
                <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <blockquote className="text-xs sm:text-sm italic text-white/75 max-w-[44ch] leading-relaxed">
                    “{FOUNDER_PROFILE.quote}”
                  </blockquote>

                  <button
                    type="button"
                    onClick={onStartBuildWithFounder}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#131126] bg-white hover:bg-white/90 rounded-full transition-colors duration-150 whitespace-nowrap shrink-0"
                  >
                    <span>Build with Love Vaidya</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </Tilt3DCard>
          </div>
        </div>

        {onNextSection && (
          <ScrollCue
            label="Next · Process & Pricing FAQ"
            onClick={onNextSection}
            className="mt-10"
          />
        )}
      </div>
    </section>
  );
}
