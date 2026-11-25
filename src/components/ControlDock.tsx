import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, ChevronUp, Copy, Crosshair, Orbit, SlidersHorizontal } from 'lucide-react';
import {
  CAMERA_PRESETS,
  CameraMode,
  CameraPreset,
  COLOR_THEMES,
  ColorThemeConfig,
} from '../data/rlvData';
import { SelectedPartInfo } from '../three/ColorSceneManager';

interface ControlDockProps {
  activeTheme: ColorThemeConfig;
  onSelectTheme: (theme: ColorThemeConfig) => void;
  spread: number;
  onChangeSpread: (value: number) => void;
  activePreset: CameraPreset['id'];
  onSelectPreset: (id: CameraPreset['id']) => void;
  autoScrollSync: boolean;
  onToggleAutoScroll: () => void;
  cameraMode: CameraMode;
  onToggleCameraMode: () => void;
  activeFocusLabel?: string;
  selectedPart: SelectedPartInfo | null;
}

const AUTO_HIDE_DELAY_MS = 4000;

export function ControlDock({
  activeTheme,
  onSelectTheme,
  spread,
  onChangeSpread,
  activePreset,
  onSelectPreset,
  autoScrollSync,
  onToggleAutoScroll,
  cameraMode,
  onToggleCameraMode,
  activeFocusLabel,
  selectedPart,
}: ControlDockProps) {
  // Auto-hidden by default so 3D controls never crowd reading
  const [collapsed, setCollapsed] = useState(true);
  const [copiedHex, setCopiedHex] = useState(false);

  const dockContainerRef = useRef<HTMLDivElement | null>(null);
  const isInteractingRef = useRef(false);
  const autoHideTimerRef = useRef<number | null>(null);
  const lastScrollYRef = useRef(typeof window !== 'undefined' ? window.scrollY : 0);

  const clearAutoHideTimer = useCallback(() => {
    if (autoHideTimerRef.current !== null) {
      window.clearTimeout(autoHideTimerRef.current);
      autoHideTimerRef.current = null;
    }
  }, []);

  const scheduleAutoHide = useCallback(() => {
    clearAutoHideTimer();
    if (isInteractingRef.current) return;
    autoHideTimerRef.current = window.setTimeout(() => {
      if (!isInteractingRef.current) {
        setCollapsed(true);
      }
    }, AUTO_HIDE_DELAY_MS);
  }, [clearAutoHideTimer]);

  // Reset idle auto-hide timer whenever dock opens or is interacted with
  useEffect(() => {
    if (!collapsed) {
      scheduleAutoHide();
    } else {
      clearAutoHideTimer();
    }
    return () => clearAutoHideTimer();
  }, [collapsed, scheduleAutoHide, clearAutoHideTimer]);

  // Briefly reveal controls when user clicks a 3D mesh, then auto-hide again
  useEffect(() => {
    if (selectedPart) {
      setCollapsed(false);
      scheduleAutoHide();
    }
  }, [selectedPart, scheduleAutoHide]);

  // Auto-hide 3D controls when scrolling away (unless user is actively hovering the dock)
  useEffect(() => {
    const onScroll = () => {
      const currentY = window.scrollY;
      const moved = Math.abs(currentY - lastScrollYRef.current);
      lastScrollYRef.current = currentY;
      if (!collapsed && !isInteractingRef.current && moved > 18) {
        setCollapsed(true);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [collapsed]);

  // Keyboard shortcut 'H' toggles 3D controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        typeof e.key === 'string' &&
        e.key.toLowerCase() === 'h' &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement) &&
        !(e.target instanceof HTMLSelectElement) &&
        !(e.target instanceof HTMLElement && e.target.isContentEditable)
      ) {
        setCollapsed((c) => !c);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleDockPointerEnter = () => {
    isInteractingRef.current = true;
    clearAutoHideTimer();
  };

  const handleDockPointerLeave = () => {
    isInteractingRef.current = false;
    if (!collapsed) {
      scheduleAutoHide();
    }
  };

  const handleDockFocus = () => {
    isInteractingRef.current = true;
    clearAutoHideTimer();
  };

  const handleDockBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    if (dockContainerRef.current && e.relatedTarget instanceof Node) {
      if (dockContainerRef.current.contains(e.relatedTarget)) return;
    }
    isInteractingRef.current = false;
    if (!collapsed) {
      scheduleAutoHide();
    }
  };

  const handleCopyHex = (hex: string) => {
    navigator.clipboard?.writeText(hex).catch(() => {});
    setCopiedHex(true);
    window.setTimeout(() => setCopiedHex(false), 1500);
  };

  return (
    <div
      ref={dockContainerRef}
      onMouseEnter={handleDockPointerEnter}
      onMouseLeave={handleDockPointerLeave}
      onFocus={handleDockFocus}
      onBlur={handleDockBlur}
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[min(1120px,95vw)] pointer-events-none flex flex-col items-center"
    >
      <button
        type="button"
        onClick={() => setCollapsed((c) => !c)}
        aria-expanded={!collapsed}
        title="Press H to toggle 3D Controls (auto-hides when idle or scrolling)"
        className={`pointer-events-auto mb-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[11px] font-medium border rounded-full shadow-lg transition-all duration-200 whitespace-nowrap shrink-0 ${
          collapsed
            ? 'bg-[#131126]/80 hover:bg-[#131126]/95 text-white/75 hover:text-white border-white/15 opacity-80 hover:opacity-100'
            : 'bg-[#131126]/95 text-white border-white/25'
        }`}
      >
        {collapsed ? (
          <>
            <SlidersHorizontal className="w-3 h-3 text-[#9C9EF2]" aria-hidden="true" />
            <span>3D Controls</span>
            <ChevronUp className="w-3.5 h-3.5 opacity-75" aria-hidden="true" />
          </>
        ) : (
          <>
            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Hide 3D Controls</span>
            <span className="hidden sm:inline text-white/45 font-mono text-[10px]">
              · Auto-hide on
            </span>
          </>
        )}
      </button>

      {!collapsed && (
        <div className="pointer-events-auto w-full bg-[#131126]/95 border border-white/15 rounded-2xl px-4 py-3 sm:px-5 sm:py-3.5 shadow-2xl">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
            {/* Auto Scroll Sync Toggle + Theme Swatches */}
            <div className="flex items-center gap-2.5 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  onToggleAutoScroll();
                  scheduleAutoHide();
                }}
                aria-pressed={autoScrollSync}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition-colors duration-150 whitespace-nowrap shrink-0 ${
                  autoScrollSync
                    ? 'bg-white text-[#131126] border-white'
                    : 'bg-white/5 text-white/75 border-white/15 hover:text-white'
                }`}
              >
                {autoScrollSync ? 'Scroll Sync: Auto' : 'Scroll Sync: Manual'}
              </button>

              <div className="flex items-center gap-1">
                {COLOR_THEMES.map((theme) => {
                  const isActive = theme.id === activeTheme.id;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => {
                        onSelectTheme(theme);
                        scheduleAutoHide();
                      }}
                      aria-label={`Switch 3D theme to ${theme.name}`}
                      aria-pressed={isActive}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-white/15 text-white border border-white/30'
                          : 'text-white/70 hover:text-white hover:bg-white/10 border border-transparent'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-white/30 shrink-0"
                        style={{ backgroundColor: theme.accentLightHex }}
                      />
                      <span className="hidden sm:inline">{theme.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Spread Slider */}
            <div className="flex items-center gap-2.5">
              <label
                htmlFor="spatial-spread"
                className="text-[11px] font-medium uppercase tracking-wider text-white/60 whitespace-nowrap"
              >
                Spread
              </label>
              <input
                id="spatial-spread"
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={spread}
                onChange={(e) => {
                  onChangeSpread(parseFloat(e.target.value));
                  scheduleAutoHide();
                }}
                className="w-24 sm:w-28 accent-[#9C9EF2] cursor-pointer"
              />
              <span className="font-mono tabular-nums text-[11px] text-white/80 w-8 text-right">
                {Math.round(spread * 100)}%
              </span>
            </div>

            {/* Camera Mode Toggle (Orbital View <-> Studio Focus) + Camera Presets */}
            <div className="flex items-center gap-2 flex-wrap self-start xl:self-auto">
              <button
                type="button"
                onClick={() => {
                  onToggleCameraMode();
                  scheduleAutoHide();
                }}
                aria-pressed={cameraMode === 'focus'}
                aria-label={
                  cameraMode === 'orbital'
                    ? 'Orbital View active. Click to switch to Studio Focus.'
                    : `Studio Focus active${activeFocusLabel ? ` (${activeFocusLabel})` : ''}. Click to switch to Orbital View.`
                }
                title={
                  cameraMode === 'orbital'
                    ? 'Orbital View: Drag to rotate 3D scene manually. Click for Studio Focus.'
                    : `Studio Focus${activeFocusLabel ? ` · ${activeFocusLabel}` : ''}: Snaps camera to capabilities on scroll. Click for Orbital View.`
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors duration-150 whitespace-nowrap shrink-0 ${
                  cameraMode === 'orbital'
                    ? 'bg-white text-[#131126] border-white hover:bg-white/90'
                    : 'bg-white/10 text-white border-white/25 hover:bg-white/15'
                }`}
              >
                {cameraMode === 'orbital' ? (
                  <>
                    <Orbit className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Orbital View</span>
                  </>
                ) : (
                  <>
                    <Crosshair
                      className="w-3.5 h-3.5 shrink-0"
                      style={{ color: activeTheme.accentLightHex }}
                      aria-hidden="true"
                    />
                    <span>Studio Focus</span>
                  </>
                )}
              </button>

              <div className="flex items-center gap-1 p-1 bg-white/5 rounded-lg border border-white/10">
                {CAMERA_PRESETS.map((preset) => {
                  const isActive = cameraMode === 'orbital' && activePreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        onSelectPreset(preset.id);
                        scheduleAutoHide();
                      }}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 ${
                        isActive ? 'bg-white text-[#131126]' : 'text-white/70 hover:text-white'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {selectedPart && (
            <div className="mt-2.5 pt-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5">
                <span
                  className="w-3.5 h-3.5 rounded border border-white/30 shrink-0"
                  style={{ backgroundColor: selectedPart.swatchHex }}
                />
                <span className="font-medium text-white">{selectedPart.label}</span>
                <span className="text-white/40" aria-hidden="true">
                  ·
                </span>
                <span className="text-white/70">{selectedPart.materialFinish}</span>
              </div>

              <button
                type="button"
                onClick={() => handleCopyHex(selectedPart.swatchHex)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/15 font-mono tabular-nums text-[11px] text-white transition-colors duration-150"
              >
                <span>{selectedPart.swatchHex.toUpperCase()}</span>
                {copiedHex ? (
                  <Check className="w-3 h-3 text-[#9C9EF2]" aria-hidden="true" />
                ) : (
                  <Copy className="w-3 h-3 text-white/70" aria-hidden="true" />
                )}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
