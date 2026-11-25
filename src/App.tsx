import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUpRight,
  Box,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleDollarSign,
  Clock,
  Compass,
  Copy,
  Globe,
  Hammer,
  Layers,
  LayoutGrid,
  Mail,
  Menu,
  Palette,
  Rocket,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import {
  BUILD_CONFIGURATIONS,
  BUILD_OPTIONS,
  CameraMode,
  CameraPreset,
  COLOR_THEMES,
  ColorThemeConfig,
  FAQ_ITEMS,
  FaqTopic,
  NEXUS_PROJECTS,
  NexusProject,
  ProjectDiscipline,
  STARTUP_STEPS,
  STARTUP_VISUAL_PREVIEW,
  STUDIO_CAPABILITIES,
  STUDIO_FOCUS_POINTS,
  StudioCapability,
  StudioFocusId,
} from './data/rlvData';
import { ColorSceneManager, SelectedPartInfo } from './three/ColorSceneManager';
import { ControlDock } from './components/ControlDock';
import { ProjectModal } from './components/ProjectModal';
import { ScrollCue } from './components/ScrollCue';
import { TrustedMarquee } from './components/TrustedMarquee';
import { LegalDocType, LegalModal } from './components/LegalModal';
import { FloatingStats } from './components/FloatingStats';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { SubPageView } from './components/SubPageView';
import { Tilt3DCard } from './components/Tilt3DCard';
import { DiwaliCelebration } from './components/DiwaliCelebration';
import { FounderSection } from './components/FounderSection';
import { BuildEstimator, EstimatorSyncPayload } from './components/BuildEstimator';
import { unlockFireworksAudio } from './utils/fireworksAudio';
import { applyPageSeo } from './utils/seoManager';
import { CAREER_ROLES, SERVICE_PAGES, SubPageId } from './data/pagesData';

type FilterType = 'All' | ProjectDiscipline;
type FaqFilterType = 'All' | FaqTopic;
type ActivePage = 'home' | SubPageId;

const SUB_PAGE_IDS: SubPageId[] = [
  'careers',
  'video-editing',
  'thumbnail-design',
  'seo-growth',
  'app-maker',
];

function parseUrlToPage(): ActivePage {
  if (typeof window === 'undefined') return 'home';
  const params = new URLSearchParams(window.location.search);
  const queryPage = params.get('page')?.trim() ?? '';
  if (SUB_PAGE_IDS.includes(queryPage as SubPageId)) {
    return queryPage as SubPageId;
  }
  const hashRaw = window.location.hash.replace(/^#\/?/, '').trim();
  return SUB_PAGE_IDS.includes(hashRaw as SubPageId) ? (hashRaw as SubPageId) : 'home';
}

const PROJECT_FILTERS: { label: string; value: FilterType }[] = [
  { label: 'All Builds', value: 'All' },
  { label: 'Mobile Apps', value: 'Mobile Apps' },
  { label: 'Web & 3D', value: 'Web & 3D' },
  { label: 'Startup MVPs', value: 'Startup MVPs' },
];

const FAQ_FILTERS: { label: string; value: FaqFilterType }[] = [
  { label: 'All Topics', value: 'All' },
  { label: 'Build Process', value: 'Build Process' },
  { label: 'Pricing', value: 'Pricing' },
  { label: 'Timelines', value: 'Timelines' },
];

function renderCapabilityIcon(iconKey: StudioCapability['iconKey']) {
  switch (iconKey) {
    case 'mobile':
      return <Smartphone className="w-5 h-5 text-[#9C9EF2]" aria-hidden="true" />;
    case 'web':
      return <Globe className="w-5 h-5 text-[#7DC3FA]" aria-hidden="true" />;
    case 'startup':
      return <Rocket className="w-5 h-5 text-[#F39A8B]" aria-hidden="true" />;
    case 'builder':
      return <SlidersHorizontal className="w-5 h-5 text-[#84D2C5]" aria-hidden="true" />;
  }
}

function renderProjectIcon(iconKey: NexusProject['iconKey']) {
  switch (iconKey) {
    case 'mobile':
      return <Smartphone className="w-4 h-4 text-[#9C9EF2]" aria-hidden="true" />;
    case 'web':
      return <Box className="w-4 h-4 text-[#7DC3FA]" aria-hidden="true" />;
    case 'startup':
      return <Rocket className="w-4 h-4 text-[#F39A8B]" aria-hidden="true" />;
    case 'workspace':
      return <LayoutGrid className="w-4 h-4 text-[#84D2C5]" aria-hidden="true" />;
  }
}

function renderStartupStepIcon(iconKey: (typeof STARTUP_STEPS)[number]['iconKey']) {
  switch (iconKey) {
    case 'blueprint':
      return <Compass className="w-5 h-5 text-[#F39A8B]" aria-hidden="true" />;
    case 'prototype':
      return <Palette className="w-5 h-5 text-[#9C9EF2]" aria-hidden="true" />;
    case 'launch':
      return <Rocket className="w-5 h-5 text-[#84D2C5]" aria-hidden="true" />;
  }
}

function renderFaqTopicIcon(topic: FaqFilterType) {
  switch (topic) {
    case 'Build Process':
      return <Hammer className="w-3.5 h-3.5 text-[#9C9EF2]" aria-hidden="true" />;
    case 'Pricing':
      return <CircleDollarSign className="w-3.5 h-3.5 text-[#84D2C5]" aria-hidden="true" />;
    case 'Timelines':
      return <Clock className="w-3.5 h-3.5 text-[#F39A8B]" aria-hidden="true" />;
    default:
      return <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />;
  }
}

function renderBuildOptionIcon(option: string) {
  if (option.includes('Mobile')) {
    return <Smartphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
  }
  if (option.includes('Website')) {
    return <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
  }
  if (option.includes('Startup')) {
    return <Rocket className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
  }
  if (option.includes('SaaS')) {
    return <LayoutGrid className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
  }
  return <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
}

interface BriefFormState {
  name: string;
  email: string;
  buildTypes: string[];
  selectedFeatures: string[];
  timeline: string;
  estimatedBudget: string;
  notes: string;
}

const INITIAL_BRIEF: BriefFormState = {
  name: '',
  email: '',
  buildTypes: [BUILD_OPTIONS[0]],
  selectedFeatures: ['OTP & Google Login', 'UPI / Card Checkout'],
  timeline: BUILD_CONFIGURATIONS[BUILD_OPTIONS[0]].recommendedTimeline,
  estimatedBudget: '',
  notes: '',
};

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const sceneManagerRef = useRef<ColorSceneManager | null>(null);

  const sectionRefs = useRef<(HTMLElement | null)[]>([]);
  const capGridRef = useRef<HTMLDivElement | null>(null);
  const buildsRef = useRef<HTMLDivElement | null>(null);
  const founderSectionRef = useRef<HTMLElement | null>(null);
  const faqSectionRef = useRef<HTMLDivElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const [activePage, setActivePage] = useState<ActivePage>(() => parseUrlToPage());
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeTheme, setActiveTheme] = useState<ColorThemeConfig>(() => {
    const initialPage = parseUrlToPage();
    if (initialPage === 'home' || initialPage === 'careers') return COLOR_THEMES[0];
    const targetId = SERVICE_PAGES[initialPage].themeId;
    return COLOR_THEMES.find((t) => t.id === targetId) ?? COLOR_THEMES[0];
  });
  const [spread, setSpread] = useState(0);
  const [activePreset, setActivePreset] = useState<CameraPreset['id']>('hero');
  const [autoScrollSync, setAutoScrollSync] = useState(true);
  const [cameraMode, setCameraMode] = useState<CameraMode>('focus');
  const [activeFocusId, setActiveFocusId] = useState<StudioFocusId>('overview');
  const [selectedPart, setSelectedPart] = useState<SelectedPartInfo | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const [projectFilter, setProjectFilter] = useState<FilterType>('All');
  const [activeProject, setActiveProject] = useState<NexusProject | null>(null);
  const [expandedCapIndex, setExpandedCapIndex] = useState<string | null>(null);
  const [startupExpanded, setStartupExpanded] = useState(false);
  const [faqTopic, setFaqTopic] = useState<FaqFilterType>('All');
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQ_ITEMS[0].id);
  const [activeLegalDoc, setActiveLegalDoc] = useState<LegalDocType>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [brief, setBrief] = useState<BriefFormState>(INITIAL_BRIEF);
  const [timelineManual, setTimelineManual] = useState(false);
  const [copiedBrief, setCopiedBrief] = useState(false);
  const [briefErrors, setBriefErrors] = useState<Partial<Record<keyof BriefFormState, string>>>({});
  const [submittedBrief, setSubmittedBrief] = useState<BriefFormState | null>(null);
  const [celebrationActive, setCelebrationActive] = useState(false);
  const [celebrationKey, setCelebrationKey] = useState(0);
  const [celebrationMuted, setCelebrationMuted] = useState(false);

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [newsletterError, setNewsletterError] = useState<string | null>(null);

  const activePageRef = useRef<ActivePage>(activePage);
  const activeThemeIdRef = useRef(activeTheme.id);
  const autoScrollRef = useRef(autoScrollSync);
  const activeFocusIdRef = useRef<StudioFocusId>(activeFocusId);
  activePageRef.current = activePage;
  activeThemeIdRef.current = activeTheme.id;
  autoScrollRef.current = autoScrollSync;
  activeFocusIdRef.current = activeFocusId;

  // Mount Three.js WebGL stage once
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const initialTheme = activeTheme;
    const manager = new ColorSceneManager(mount, initialTheme, {
      onSelectPart: (info) => setSelectedPart(info),
      onContextLost: (lost) => setContextLost(lost),
    });
    sceneManagerRef.current = manager;

    return () => {
      manager.dispose();
      sceneManagerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep document title, meta tags, canonical URL, OpenGraph, and JSON-LD in sync with active page
  useEffect(() => {
    applyPageSeo(activePage);
  }, [activePage]);

  // Sync browser Back/Forward query & hash navigation
  useEffect(() => {
    const handleRouteSync = () => {
      const nextPage = parseUrlToPage();
      setActivePage(nextPage);
      setScrollProgress(0);
      window.scrollTo({ top: 0, behavior: 'smooth' });

      const targetThemeId =
        nextPage === 'home' || nextPage === 'careers'
          ? 'very-peri'
          : SERVICE_PAGES[nextPage].themeId;
      const themeObj = COLOR_THEMES.find((t) => t.id === targetThemeId) ?? COLOR_THEMES[0];
      setActiveTheme(themeObj);
      setActivePreset(themeObj.targetPreset);
      sceneManagerRef.current?.setTheme(themeObj);
      sceneManagerRef.current?.setCameraPreset(themeObj.targetPreset);
    };

    window.addEventListener('hashchange', handleRouteSync);
    window.addEventListener('popstate', handleRouteSync);
    return () => {
      window.removeEventListener('hashchange', handleRouteSync);
      window.removeEventListener('popstate', handleRouteSync);
    };
  }, []);

  // Scroll-driven reading progress bar + 3D theme, spatial spread, and orbital progress
  useEffect(() => {
    const handleScroll = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1,
      );
      const progress = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
      setScrollProgress(progress);

      const manager = sceneManagerRef.current;
      if (!manager) return;
      manager.setScrollProgress(progress);

      if (activePageRef.current !== 'home') return;

      // Determine Studio Focus capability landmark on scroll
      const focusAnchorY = window.innerHeight * 0.44;
      let nextFocusId: StudioFocusId = 'overview';
      const launchEl = sectionRefs.current[3];
      const founderEl = founderSectionRef.current;
      const startupEl = sectionRefs.current[2];
      const buildsEl = buildsRef.current;
      const capGridEl = capGridRef.current;
      const capSectionEl = sectionRefs.current[1];

      if (launchEl && launchEl.getBoundingClientRect().top <= focusAnchorY + 80) {
        nextFocusId = 'launch';
      } else if (founderEl && founderEl.getBoundingClientRect().top <= focusAnchorY + 80) {
        nextFocusId = 'founder';
      } else if (startupEl && startupEl.getBoundingClientRect().top <= focusAnchorY + 80) {
        nextFocusId = 'startup';
      } else if (buildsEl && buildsEl.getBoundingClientRect().top <= focusAnchorY + 60) {
        nextFocusId = 'builds';
      } else if (
        capGridEl &&
        capGridEl.getBoundingClientRect().top <= focusAnchorY + 110 &&
        capGridEl.getBoundingClientRect().bottom >= focusAnchorY - 110
      ) {
        const gridRect = capGridEl.getBoundingClientRect();
        const gridRatio = Math.min(
          Math.max((focusAnchorY - gridRect.top) / Math.max(gridRect.height, 1), 0),
          0.999,
        );
        if (gridRatio < 0.25) nextFocusId = 'cap-01';
        else if (gridRatio < 0.5) nextFocusId = 'cap-02';
        else if (gridRatio < 0.75) nextFocusId = 'cap-03';
        else nextFocusId = 'cap-04';
      } else if (capSectionEl && capSectionEl.getBoundingClientRect().top <= focusAnchorY + 80) {
        nextFocusId = 'cap-01';
      }

      if (nextFocusId !== activeFocusIdRef.current) {
        setActiveFocusId(nextFocusId);
        manager.setStudioFocus(STUDIO_FOCUS_POINTS[nextFocusId]);
      }

      if (!autoScrollRef.current) return;

      // Smooth multi-peak spread curve across page depth:
      // 0% -> 48% -> 88% -> 18%
      let dynamicSpread = 0;
      if (progress < 0.35) {
        dynamicSpread = (progress / 0.35) * 0.48;
      } else if (progress < 0.72) {
        dynamicSpread = 0.48 + ((progress - 0.35) / 0.37) * 0.4;
      } else {
        dynamicSpread = 0.88 - ((progress - 0.72) / 0.28) * 0.7;
      }
      const clampedSpread = Math.min(Math.max(dynamicSpread, 0), 1);
      setSpread(clampedSpread);
      manager.setSpread(clampedSpread);

      // Determine active section closest to upper-middle viewport
      const anchorY = window.innerHeight * 0.38;
      let matchedIndex = 0;
      let bestDistance = Infinity;
      sectionRefs.current.forEach((el, idx) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const dist = Math.abs(rect.top - anchorY);
        if (rect.top <= anchorY + 120 && dist < bestDistance) {
          bestDistance = dist;
          matchedIndex = idx;
        }
      });

      const nextTheme = COLOR_THEMES[matchedIndex] ?? COLOR_THEMES[0];
      if (nextTheme.id !== activeThemeIdRef.current) {
        setActiveTheme(nextTheme);
        setActivePreset(nextTheme.targetPreset);
        manager.setTheme(nextTheme);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [activePage]);

  const filteredProjects = useMemo(() => {
    if (projectFilter === 'All') return NEXUS_PROJECTS;
    return NEXUS_PROJECTS.filter((p) => p.category === projectFilter);
  }, [projectFilter]);

  const filteredFaqs = useMemo(() => {
    if (faqTopic === 'All') return FAQ_ITEMS;
    return FAQ_ITEMS.filter((item) => item.topic === faqTopic);
  }, [faqTopic]);

  const availableFeatures = useMemo(() => {
    const featureSet = new Set<string>();
    brief.buildTypes.forEach((track) => {
      BUILD_CONFIGURATIONS[track]?.features.forEach((feat) => featureSet.add(feat));
    });
    return Array.from(featureSet);
  }, [brief.buildTypes]);

  const activePrimaryConfig = useMemo(() => {
    const primary = brief.buildTypes[0];
    return primary ? BUILD_CONFIGURATIONS[primary] ?? null : null;
  }, [brief.buildTypes]);

  const handleToggleBuildOption = (option: string) => {
    setBrief((prev) => {
      const exists = prev.buildTypes.includes(option);
      const nextTypes = exists
        ? prev.buildTypes.filter((t) => t !== option)
        : [...prev.buildTypes, option];

      const nextAllowed = new Set<string>();
      nextTypes.forEach((t) => BUILD_CONFIGURATIONS[t]?.features.forEach((f) => nextAllowed.add(f)));

      let nextFeatures = prev.selectedFeatures.filter((f) => nextAllowed.has(f));
      if (!exists && prev.buildTypes.length === 0) {
        const defaultFeature = BUILD_CONFIGURATIONS[option]?.features[0];
        if (defaultFeature && !nextFeatures.includes(defaultFeature)) {
          nextFeatures = [defaultFeature];
        }
      }

      let nextTimeline = prev.timeline;
      if (!timelineManual && nextTypes.length > 0) {
        if (nextTypes.length > 1) {
          nextTimeline = '8–12 Weeks (Full App + Web Platform)';
        } else {
          nextTimeline = BUILD_CONFIGURATIONS[nextTypes[0]]?.recommendedTimeline ?? prev.timeline;
        }
      }

      return {
        ...prev,
        buildTypes: nextTypes,
        selectedFeatures: nextFeatures,
        timeline: nextTimeline,
      };
    });

    if (briefErrors.buildTypes) {
      setBriefErrors((err) => ({ ...err, buildTypes: undefined }));
    }
  };

  const handleToggleFeatureChip = (feature: string) => {
    setBrief((prev) => {
      const exists = prev.selectedFeatures.includes(feature);
      const nextFeatures = exists
        ? prev.selectedFeatures.filter((f) => f !== feature)
        : [...prev.selectedFeatures, feature];
      return {
        ...prev,
        selectedFeatures: nextFeatures,
      };
    });
    if (briefErrors.notes) {
      setBriefErrors((err) => ({ ...err, notes: undefined }));
    }
  };

  const handleManualTheme = (theme: ColorThemeConfig) => {
    setAutoScrollSync(false);
    setActiveTheme(theme);
    sceneManagerRef.current?.setTheme(theme);
    setSelectedPart(null);
  };

  const handleManualSpread = (value: number) => {
    setAutoScrollSync(false);
    setSpread(value);
    sceneManagerRef.current?.setSpread(value);
  };

  const handleManualPreset = (presetId: CameraPreset['id']) => {
    setAutoScrollSync(false);
    setCameraMode('orbital');
    setActivePreset(presetId);
    sceneManagerRef.current?.setCameraMode('orbital');
    sceneManagerRef.current?.setCameraPreset(presetId);
  };

  const handleToggleCameraMode = () => {
    setCameraMode((prev) => {
      const next: CameraMode = prev === 'orbital' ? 'focus' : 'orbital';
      const manager = sceneManagerRef.current;
      if (manager) {
        manager.setCameraMode(next);
        if (next === 'focus') {
          const focusPoint =
            STUDIO_FOCUS_POINTS[activeFocusIdRef.current] ?? STUDIO_FOCUS_POINTS.overview;
          manager.setStudioFocus(focusPoint);
        }
      }
      return next;
    });
  };

  const navigateToPage = (
    page: ActivePage,
    sectionIndex?: number,
    prefillTrack?: string,
    scrollToFaq?: boolean,
  ) => {
    setActiveProject(null);
    setActiveLegalDoc(null);
    setMobileMenuOpen(false);

    if (page !== 'home') {
      setActivePage(page);
      setScrollProgress(0);
      const nextUrl = `${window.location.pathname}?page=${page}`;
      if (`${window.location.pathname}${window.location.search}` !== nextUrl || window.location.hash) {
        window.history.pushState(null, '', nextUrl);
      }
      const targetThemeId = page === 'careers' ? 'very-peri' : SERVICE_PAGES[page].themeId;
      const themeObj = COLOR_THEMES.find((t) => t.id === targetThemeId) ?? COLOR_THEMES[0];
      setActiveTheme(themeObj);
      setActivePreset(themeObj.targetPreset);
      setSpread(0.32);
      sceneManagerRef.current?.setTheme(themeObj);
      sceneManagerRef.current?.setCameraPreset(themeObj.targetPreset);
      sceneManagerRef.current?.setSpread(0.32);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const wasSubPage = activePageRef.current !== 'home';
    setActivePage('home');
    if (window.location.search || window.location.hash) {
      window.history.pushState(null, '', window.location.pathname);
    }

    if (prefillTrack) {
      setSubmittedBrief(null);
      const matchedOption =
        BUILD_OPTIONS.find((opt) =>
          prefillTrack.toLowerCase().includes('mobile')
            ? opt.includes('Mobile')
            : prefillTrack.toLowerCase().includes('3d') || prefillTrack.toLowerCase().includes('website')
              ? opt.includes('Website')
              : prefillTrack.toLowerCase().includes('startup')
                ? opt.includes('Startup')
                : prefillTrack.toLowerCase().includes('saas')
                  ? opt.includes('SaaS')
                  : opt.includes('Custom'),
        ) ?? BUILD_OPTIONS[0];

      setBrief((prev) => ({
        ...prev,
        buildTypes: [matchedOption],
        timeline: BUILD_CONFIGURATIONS[matchedOption]?.recommendedTimeline ?? prev.timeline,
        notes: `Interested in RLV Nexus service: "${prefillTrack}". `,
      }));
    }

    const performHomeScroll = () => {
      if (scrollToFaq && faqSectionRef.current) {
        faqSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      if (typeof sectionIndex === 'number') {
        const targetEl = sectionRefs.current[sectionIndex];
        targetEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (sectionIndex === 3) {
          window.setTimeout(() => {
            nameInputRef.current?.focus({ preventScroll: true });
          }, 450);
        }
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    if (wasSubPage) {
      window.setTimeout(performHomeScroll, 60);
    } else {
      performHomeScroll();
    }
  };

  const scrollToSection = (index: number, prefillProject?: string) => {
    navigateToPage('home', index, prefillProject);
  };

  const scrollToFounder = () => {
    setActiveLegalDoc(null);
    setMobileMenuOpen(false);
    const wasSubPage = activePageRef.current !== 'home';
    setActivePage('home');
    if (window.location.search || window.location.hash) {
      window.history.pushState(null, '', window.location.pathname);
    }
    const performScroll = () => {
      founderSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    if (wasSubPage) {
      window.setTimeout(performScroll, 60);
    } else {
      performScroll();
    }
  };

  const handleApplyEstimate = (payload: EstimatorSyncPayload) => {
    const summaryLabel = `${payload.budgetRangeText} (L${payload.complexityLevel} ${payload.complexityTitle} · ${payload.durationWeeks} Wks)`;
    setTimelineManual(true);
    setBrief((prev) => ({
      ...prev,
      timeline: payload.recommendedWindow,
      estimatedBudget: summaryLabel,
    }));
  };

  const formatBriefText = (data: BriefFormState) =>
    [
      `Name / Startup: ${data.name}`,
      `Email: ${data.email}`,
      `What We Are Building: ${data.buildTypes.join(', ')}`,
      `Selected Features: ${data.selectedFeatures.length > 0 ? data.selectedFeatures.join(', ') : 'To be scoped'}`,
      `Target Launch Window: ${data.timeline}`,
      ...(data.estimatedBudget ? [`Estimated Budget Range: ${data.estimatedBudget}`] : []),
      `Project Details: ${data.notes.trim() || 'Included in selected tracks & features above.'}`,
    ].join('\n');

  const triggerDiwaliCelebration = () => {
    unlockFireworksAudio();
    setCelebrationActive(true);
    setCelebrationKey((k) => k + 1);
  };

  const handleBriefSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errors: Partial<Record<keyof BriefFormState, string>> = {};
    if (brief.buildTypes.length === 0) {
      errors.buildTypes = 'Please select at least one option you are building.';
    }
    if (!brief.name.trim()) {
      errors.name = 'Please enter your name or company.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(brief.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!brief.notes.trim() && brief.selectedFeatures.length === 0) {
      errors.notes = 'Select at least one feature above or share brief project details.';
    }
    if (Object.keys(errors).length > 0) {
      setBriefErrors(errors);
      return;
    }
    setBriefErrors({});
    setCopiedBrief(false);
    setSubmittedBrief({ ...brief });
    triggerDiwaliCelebration();
  };

  const handleNewsletterSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = newsletterEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setNewsletterError('Please enter a valid email address.');
      setNewsletterStatus('error');
      return;
    }

    setNewsletterError(null);
    setNewsletterStatus('submitting');

    // Simulated async API call for newsletter sign-up
    await new Promise<void>((resolve) => {
      window.setTimeout(() => resolve(), 550);
    });

    setNewsletterStatus('success');
  };

  return (
    <div className="relative min-h-screen text-white selection:bg-[#9C9EF2] selection:text-[#131126]">
      {/* Theme-Colored Viewport Reading Depth Progress Bar */}
      <ScrollProgressBar progress={scrollProgress} theme={activeTheme} />

      {/* Smoothly transitioning gradient layer behind WebGL */}
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-20 transition-all duration-700 ease-out"
        style={{
          background: `linear-gradient(155deg, ${activeTheme.bgTop} 0%, ${activeTheme.bgBottom} 100%)`,
        }}
      />

      {/* Fixed Full-Viewport 3D WebGL Stage */}
      <div
        ref={canvasMountRef}
        className="fixed inset-0 z-0"
        aria-label="Interactive 3D RLV Nexus sculpture"
      />

      {/* Soft left gradient scrim for high legibility over 3D primitives */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-y-0 left-0 w-full lg:w-[60%] z-[1]"
        style={{
          background:
            'linear-gradient(90deg, rgba(13, 12, 26, 0.72) 0%, rgba(13, 12, 26, 0.36) 68%, rgba(13, 12, 26, 0) 100%)',
        }}
      />

      {contextLost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#131126]/95 p-6 text-center">
          <div className="max-w-md space-y-2">
            <h2 className="text-lg font-semibold">3D Canvas Paused</h2>
            <p className="text-sm text-white/75">
              WebGL context was temporarily suspended. Scroll or reload to restore the 3D scene.
            </p>
          </div>
        </div>
      )}

      {/* Strict 3-Zone Sticky Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#121024]/88">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Wordmark */}
          <a
            href="#overview"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection(0);
            }}
            className="inline-flex items-center gap-2.5 font-bold tracking-[0.12em] text-sm text-white whitespace-nowrap shrink-0"
          >
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="M10 1.5L18 6V14L10 18.5L2 14V6L10 1.5Z"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <path d="M10 1.5V10M10 10L18 6M10 10L2 6" stroke="currentColor" strokeWidth="1.4" />
            </svg>
            <span>RLV NEXUS</span>
          </a>

          {/* Zone 2: 4 Clean Single-Line Nav Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-xs font-medium text-white/75"
          >
            <button
              type="button"
              onClick={() => scrollToSection(0)}
              className={`py-1 border-b transition-colors duration-150 whitespace-nowrap shrink-0 ${
                activePage === 'home' && activeTheme.id === 'very-peri'
                  ? 'text-white border-white'
                  : 'border-transparent hover:text-white'
              }`}
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => scrollToSection(1)}
              className={`py-1 border-b transition-colors duration-150 whitespace-nowrap shrink-0 ${
                activePage === 'home' && activeTheme.id === 'cobalt-mineral'
                  ? 'text-white border-white'
                  : 'border-transparent hover:text-white'
              }`}
            >
              Apps &amp; Web
            </button>
            <button
              type="button"
              onClick={() => scrollToSection(2)}
              className={`py-1 border-b transition-colors duration-150 whitespace-nowrap shrink-0 ${
                activePage === 'home' && activeTheme.id === 'crimson-dusk'
                  ? 'text-white border-white'
                  : 'border-transparent hover:text-white'
              }`}
            >
              Startup Studio
            </button>
            <button
              type="button"
              onClick={scrollToFounder}
              className={`py-1 border-b transition-colors duration-150 whitespace-nowrap shrink-0 ${
                activePage === 'home' && activeFocusId === 'founder'
                  ? 'text-white border-white'
                  : 'border-transparent hover:text-white'
              }`}
            >
              Founder
            </button>
            <button
              type="button"
              onClick={() => scrollToSection(3)}
              className={`py-1 border-b transition-colors duration-150 whitespace-nowrap shrink-0 ${
                activePage === 'home' && activeTheme.id === 'emerald-sage'
                  ? 'text-white border-white'
                  : 'border-transparent hover:text-white'
              }`}
            >
              Contact
            </button>
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => scrollToSection(3)}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-[#131126] bg-white hover:bg-white/90 rounded-full transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              Start a Project
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/10 border border-white/15 text-white"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#121024] px-6 py-4 flex flex-col gap-2 text-sm font-medium">
            <button
              type="button"
              onClick={() => scrollToSection(0)}
              className="text-left py-2 hover:text-[#9C9EF2]"
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => scrollToSection(1)}
              className="text-left py-2 hover:text-[#9C9EF2]"
            >
              Apps &amp; Web
            </button>
            <button
              type="button"
              onClick={() => scrollToSection(2)}
              className="text-left py-2 hover:text-[#9C9EF2]"
            >
              Startup Studio
            </button>
            <button
              type="button"
              onClick={scrollToFounder}
              className="text-left py-2 hover:text-[#9C9EF2]"
            >
              Founder · Love Vaidya
            </button>
            <button
              type="button"
              onClick={() => scrollToSection(3)}
              className="text-left py-2 hover:text-[#9C9EF2]"
            >
              Contact
            </button>
          </div>
        )}
      </header>

      {/* Scrollable Editorial Foreground or Dedicated Sub-Page over Live 3D Stage */}
      {activePage !== 'home' ? (
        <SubPageView
          pageId={activePage}
          onBackHome={() => navigateToPage('home')}
          onStartProject={(track) => navigateToPage('home', 3, track)}
        />
      ) : (
      <main className="relative z-10 pointer-events-none">
        {/* CHAPTER 1: HERO (Very Peri) */}
        <section
          id="overview"
          ref={(el) => {
            sectionRefs.current[0] = el;
          }}
          className="max-w-7xl mx-auto px-6 sm:px-10 min-h-[calc(100vh-4rem)] flex flex-col justify-between pt-14 pb-28 sm:pt-20"
        >
          <div className="max-w-[520px] pointer-events-auto">
            <p className="font-mono text-xs font-medium tracking-[0.18em] uppercase text-white/80">
              RLV NEXUS · APP, WEB &amp; STARTUP STUDIO
            </p>

            <h1 className="mt-4 text-4xl sm:text-5xl lg:text-[3.65rem] font-extrabold leading-[1.06] tracking-tight text-white">
              We craft apps, 3D websites &amp; startups.
            </h1>

            <p className="mt-5 text-base leading-relaxed text-white/80 max-w-[44ch]">
              From native iOS and Android apps to interactive WebGL websites and complete 0-to-1
              startup launches—RLV Nexus turns ambitious product ideas into shipped software.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => scrollToSection(3)}
                className="px-6 py-3 text-sm font-semibold text-[#131126] bg-white hover:bg-white/90 rounded-full shadow-lg transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                Start Your Build
              </button>
              <button
                type="button"
                onClick={() => scrollToSection(1)}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#131126]/85 hover:bg-[#1E1B36] border border-white/20 rounded-full transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                <span>Explore Capabilities</span>
                <ArrowDown className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-6 text-xs font-mono text-white/60">
              {cameraMode === 'focus'
                ? 'Studio Focus active — 3D camera snaps to capabilities on scroll'
                : 'Orbital View active — drag anywhere on background to rotate 3D scene'}
            </p>
          </div>

          <ScrollCue
            label="Scroll for Apps & 3D Web"
            onClick={() => scrollToSection(1)}
            className="mt-12"
          />
        </section>

        {/* FLOATING ACHIEVEMENT COUNTER (Below Hero) */}
        <FloatingStats />

        {/* TRUSTED BY LOGO MARQUEE (Directly under Hero stats) */}
        <TrustedMarquee />

        {/* CHAPTER 2: APP MAKER & WEB STUDIO (Cobalt Mineral) */}
        <section
          id="capabilities"
          ref={(el) => {
            sectionRefs.current[1] = el;
          }}
          className="max-w-7xl mx-auto px-6 sm:px-10 py-24 lg:py-32"
        >
          <div className="max-w-3xl pointer-events-auto">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-white/75">
              02 · App Maker &amp; Digital Engineering
            </p>
            <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
              We build your Mobile App, Website, and full Startup.
            </h2>
            <p className="mt-4 text-base text-white/80 leading-relaxed max-w-[56ch]">
              Simple, visual, and ready for real customers. Whether you run a shop, need an app on
              Google Play, want a 3D product website, or are starting a new company from zero—we
              build everything under one roof.
            </p>

            {/* Quick 3-Icon Interactive 3D Visual Guide */}
            <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl">
              <Tilt3DCard
                accentHex="#9C9EF2"
                maxTilt={10}
                asButton
                onClick={() => {
                  setProjectFilter('Mobile Apps');
                  document.getElementById('selected-builds')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
              >
                <div className="flex items-center gap-3 px-4 py-3">
                  <div className="w-9 h-9 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                    <Smartphone className="w-4 h-4 text-[#9C9EF2]" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">Mobile Apps</div>
                    <div className="text-[11px] text-white/60">Android &amp; iPhone</div>
                  </div>
                </div>
              </Tilt3DCard>

              <Tilt3DCard
                accentHex="#7DC3FA"
                maxTilt={10}
                asButton
                onClick={() => {
                  setProjectFilter('Web & 3D');
                  document.getElementById('selected-builds')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
              >
                <div className="flex items-center gap-3 px-4 py-3">
                  <div className="w-9 h-9 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                    <Globe className="w-4 h-4 text-[#7DC3FA]" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">3D Websites</div>
                    <div className="text-[11px] text-white/60">Fast &amp; Interactive</div>
                  </div>
                </div>
              </Tilt3DCard>

              <Tilt3DCard
                accentHex="#F39A8B"
                maxTilt={10}
                asButton
                onClick={() => scrollToSection(2)}
              >
                <div className="flex items-center gap-3 px-4 py-3">
                  <div className="w-9 h-9 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                    <Rocket className="w-4 h-4 text-[#F39A8B]" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">Startup Launch</div>
                    <div className="text-[11px] text-white/60">Zero to Live Business</div>
                  </div>
                </div>
              </Tilt3DCard>
            </div>
          </div>

          {/* 2x2 Interactive 3D Box Grid with Inner Hover Parallax & Front-Side 3D Click Pop */}
          <div
            ref={capGridRef}
            className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-7 max-w-4xl pointer-events-auto"
          >
            {STUDIO_CAPABILITIES.map((cap) => {
              const isExpanded = expandedCapIndex === cap.index;
              return (
                <Tilt3DCard
                  key={cap.index}
                  accentHex={cap.accentHex}
                  maxTilt={10}
                  isActive={isExpanded}
                  onClick={() =>
                    setExpandedCapIndex((prev) => (prev === cap.index ? null : cap.index))
                  }
                >
                  <div className="h-full flex flex-col">
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-t-2xl bg-[#0B0A18] border-b border-white/10">
                      <img
                        src={cap.image}
                        alt={cap.imageAlt}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover tilt-parallax-media"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#14122B] to-transparent"
                      />
                      <div className="absolute bottom-3 left-5 right-5 flex items-center justify-between gap-2 tilt-parallax-caption">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="font-mono tabular-nums text-xs font-bold shrink-0"
                            style={{ color: cap.accentHex }}
                          >
                            {cap.index}.
                          </span>
                          <span className="text-[11px] font-medium text-white/90 truncate">
                            {cap.plainSummary}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start gap-3.5">
                          <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0 mt-0.5 shadow-md tilt-parallax-icon">
                            {renderCapabilityIcon(cap.iconKey)}
                          </div>
                          <div>
                            <h3 className="text-lg font-bold text-white leading-snug">{cap.title}</h3>
                            <p className="mt-0.5 text-xs font-medium text-white/60">{cap.subtitle}</p>
                          </div>
                        </div>

                        <p className="mt-4 text-sm leading-relaxed text-white/80">{cap.description}</p>

                        {isExpanded && (
                          <div className="mt-4 pt-4 border-t border-white/15 space-y-2.5">
                            <div className="flex items-center justify-between font-mono text-[11px]">
                              <span className="uppercase tracking-wider text-white/55">
                                Included in Build
                              </span>
                              <span style={{ color: cap.accentHex }} className="font-semibold">
                                {cap.turnaround}
                              </span>
                            </div>
                            <ul className="space-y-1.5 text-xs text-white/90">
                              {cap.backDeliverables.map((item) => (
                                <li key={item} className="flex items-start gap-2">
                                  <Check
                                    className="w-3.5 h-3.5 shrink-0 mt-0.5"
                                    style={{ color: cap.accentHex }}
                                    aria-hidden="true"
                                  />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                            <div className="pt-2 flex justify-end">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigateToPage('home', 3, cap.title);
                                }}
                                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#131126] bg-white hover:bg-white/90 rounded-full transition-colors duration-150 whitespace-nowrap"
                              >
                                <span>Start This Build</span>
                                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-2 font-mono text-[11px] text-white/60">
                        <span className="truncate">{cap.tags}</span>
                        <span
                          className="inline-flex items-center gap-1 shrink-0 font-semibold"
                          style={{ color: cap.accentHex }}
                        >
                          <span>{isExpanded ? 'Hide Details' : 'Tap to Inspect'}</span>
                          <ChevronDown
                            className={`w-3.5 h-3.5 transition-transform duration-200 ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </span>
                      </div>
                    </div>
                  </div>
                </Tilt3DCard>
              );
            })}
          </div>

          {/* Shipped Builds with 3D Visual Preview Cards & Category Filter */}
          <div ref={buildsRef} id="selected-builds" className="mt-20 max-w-4xl pointer-events-auto">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h3 className="text-2xl font-bold tracking-tight text-white">
                  Real Apps, Websites &amp; Startups We Built
                </h3>
                <p className="mt-1 text-sm text-white/70">
                  Tap any 3D card to see how it looks, what it achieved, and the weekly timeline.
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Filter RLV Nexus builds"
                className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#131126]/90 border border-white/15 self-start sm:self-auto"
              >
                {PROJECT_FILTERS.map((tab) => {
                  const isActive = projectFilter === tab.value;
                  return (
                    <button
                      key={tab.value}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setProjectFilter(tab.value)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-white text-[#131126]'
                          : 'text-white/70 hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {filteredProjects.map((project) => (
                <Tilt3DCard
                  key={project.id}
                  accentHex={project.accentHex}
                  maxTilt={9}
                  asButton
                  onClick={() => setActiveProject(project)}
                >
                  <div className="h-full flex flex-col justify-between">
                    <div className="relative h-36 w-full overflow-hidden rounded-t-2xl bg-[#0B0A18] border-b border-white/10">
                      <img
                        src={project.image}
                        alt={project.imageAlt}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover tilt-parallax-media"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#14122B] to-transparent"
                      />
                    </div>

                    <div className="p-6 flex-1 flex flex-col justify-between gap-4 w-full">
                      <div>
                        <div className="flex items-center justify-between gap-2 tilt-parallax-caption">
                          <div className="inline-flex items-center gap-2 font-mono text-[11px] text-white/65">
                            {renderProjectIcon(project.iconKey)}
                            <span>{project.category}</span>
                            <span aria-hidden="true">·</span>
                            <span>{project.timeline}</span>
                          </div>
                        </div>

                        <h4 className="mt-2.5 text-lg font-bold text-white group-hover:text-[#9C9EF2] transition-colors duration-150">
                          {project.title}
                        </h4>
                        <p className="mt-2 text-sm text-white/75 leading-relaxed">{project.summary}</p>

                        <div className="mt-3 flex items-start gap-2 text-xs font-medium text-[#84D2C5]">
                          <Check className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{project.plainResult}</span>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs w-full">
                        <span className="font-mono text-white/55 truncate pr-2">{project.stack}</span>
                        <span className="inline-flex items-center gap-1 font-medium text-white whitespace-nowrap shrink-0">
                          Inspect build
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                      </div>
                    </div>
                  </div>
                </Tilt3DCard>
              ))}
            </div>
          </div>

          <ScrollCue
            label="Next · Startup Creator Studio"
            onClick={() => scrollToSection(2)}
            className="mt-12"
          />
        </section>

        {/* CHAPTER 3: STARTUP CREATOR PROCESS (Vermilion Dusk) */}
        <section
          id="startups"
          ref={(el) => {
            sectionRefs.current[2] = el;
          }}
          className="max-w-7xl mx-auto px-6 sm:px-10 py-24 lg:py-32"
        >
          <div className="max-w-3xl pointer-events-auto">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-white/75">
              03 · Startup Creator &amp; 0-to-1 Launch
            </p>
            <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
              From a rough notebook idea to your own live startup.
            </h2>
            <p className="mt-4 text-base text-white/80 leading-relaxed max-w-[54ch]">
              No confusing agency handoffs. Work directly with senior app builders and 3D designers
              who take your business from zero to real paying customers—step by step, every week.
            </p>

            {/* Interactive 3D Startup Launch Box (Front-only 3D Pop & Parallax) */}
            <div className="mt-8">
              <Tilt3DCard
                accentHex="#F39A8B"
                maxTilt={7}
                isActive={startupExpanded}
                onClick={() => setStartupExpanded((prev) => !prev)}
              >
                <div className="grid grid-cols-1 sm:grid-cols-12 items-center">
                  <div className="sm:col-span-5 h-48 sm:h-full bg-[#0B0A18] overflow-hidden rounded-t-2xl sm:rounded-l-2xl sm:rounded-tr-none">
                    <img
                      src={STARTUP_VISUAL_PREVIEW.image}
                      alt={STARTUP_VISUAL_PREVIEW.alt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover tilt-parallax-media"
                    />
                  </div>
                  <div className="sm:col-span-7 p-6 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-mono text-[11px] uppercase tracking-wider text-[#F39A8B]">
                        What You Get in One Startup Package
                      </div>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#F39A8B] font-semibold">
                        <span>{startupExpanded ? '4–8 Wks' : 'Details'}</span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform duration-200 ${
                            startupExpanded ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                    <div className="text-lg font-bold text-white leading-snug tilt-parallax-caption">
                      App + Website + Payments + Cloud Live Together
                    </div>
                    <ul className="space-y-2 text-xs text-white/80">
                      <li className="flex items-center gap-2">
                        <Smartphone className="w-3.5 h-3.5 text-[#9C9EF2] shrink-0" aria-hidden="true" />
                        <span>Android &amp; iPhone app ready for Play Store</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Globe className="w-3.5 h-3.5 text-[#7DC3FA] shrink-0" aria-hidden="true" />
                        <span>Fast website &amp; admin panel to manage customers</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Rocket className="w-3.5 h-3.5 text-[#F39A8B] shrink-0" aria-hidden="true" />
                        <span>Weekly live demos every Friday so you see progress</span>
                      </li>
                    </ul>

                    {startupExpanded && (
                      <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                        <span className="text-[11px] font-mono text-white/70">
                          UPI / Stripe + 100% GitHub Ownership
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigateToPage('home', 3, 'Full Startup MVP Launch');
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#131126] bg-white hover:bg-white/90 rounded-full transition-colors duration-150 whitespace-nowrap"
                        >
                          <span>Start My Startup</span>
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </Tilt3DCard>
            </div>

            {/* 3 Simple Steps with Icons */}
            <div className="mt-6 divide-y divide-white/15 bg-[#131126]/88 rounded-2xl px-6 sm:px-8 border border-white/15">
              {STARTUP_STEPS.map((item) => (
                <div key={item.step} className="py-6 flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0 mt-0.5">
                    {renderStartupStepIcon(item.iconKey)}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-white/60">
                      <span className="font-semibold text-[#F39A8B] tabular-nums">
                        STEP {item.step}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.plainTag}</span>
                    </div>
                    <h3 className="mt-1 text-lg font-bold text-white">{item.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-white/80">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Adjacent Attributable Founder Proof */}
            <figure className="mt-8 p-6 sm:p-7 rounded-2xl bg-[#131126]/88 border border-white/15">
              <blockquote className="text-base sm:text-lg font-medium leading-relaxed text-white">
                “RLV Nexus took FinDeck from rough Figma flows to a live iOS &amp; Android app
                plus our launch website in seven weeks—helping us cross 12,000 active founders.”
              </blockquote>
              <figcaption className="mt-4 flex items-center gap-2 text-xs text-white/65">
                <CheckCircle2 className="w-4 h-4 text-[#84D2C5] shrink-0" aria-hidden="true" />
                <span className="font-semibold text-white">Rohan Verma</span>
                <span aria-hidden="true">·</span>
                <span>Founder, FinDeck India</span>
              </figcaption>
            </figure>

            <ScrollCue
              label="Next · Meet Founder Love Vaidya"
              onClick={scrollToFounder}
              className="mt-10"
            />
          </div>
        </section>

        {/* FOUNDER SECTION · Love Vaidya (Interactive 3D Portrait Box & Studio Cube) */}
        <FounderSection
          sectionRef={(el) => {
            founderSectionRef.current = el;
          }}
          onStartBuildWithFounder={() => scrollToSection(3)}
          onNextSection={() =>
            document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }
        />

        {/* FAQ SECTION (Below Founder Section) */}
        <section
          id="faq"
          ref={faqSectionRef}
          className="max-w-7xl mx-auto px-6 sm:px-10 py-16 lg:py-24"
        >
          <div className="max-w-3xl pointer-events-auto">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-white/75">
                  Questions &amp; Answers
                </p>
                <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-white">
                  Process, pricing &amp; timelines
                </h2>
              </div>

              <div
                role="tablist"
                aria-label="Filter frequently asked questions"
                className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#131126]/90 border border-white/15 self-start sm:self-auto"
              >
                {FAQ_FILTERS.map((tab) => {
                  const isActive = faqTopic === tab.value;
                  return (
                    <button
                      key={tab.value}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        setFaqTopic(tab.value);
                        const firstMatch =
                          tab.value === 'All'
                            ? FAQ_ITEMS[0]
                            : FAQ_ITEMS.find((item) => item.topic === tab.value);
                        if (firstMatch) setOpenFaqId(firstMatch.id);
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 ${
                        isActive ? 'bg-white text-[#131126]' : 'text-white/70 hover:text-white'
                      }`}
                    >
                      {renderFaqTopicIcon(tab.value)}
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-8 divide-y divide-white/15 bg-[#131126]/88 rounded-2xl px-6 sm:px-8 border border-white/15">
              {filteredFaqs.map((item) => {
                const isOpen = openFaqId === item.id;
                return (
                  <div key={item.id} className="py-5">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${item.id}`}
                      onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                      className="w-full text-left flex items-start justify-between gap-4 group"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0 mt-0.5">
                          {renderFaqTopicIcon(item.topic)}
                        </div>
                        <div>
                          <span className="font-mono text-[11px] text-white/55">
                            {item.topic}
                          </span>
                          <h3 className="mt-0.5 text-base sm:text-lg font-semibold text-white group-hover:text-[#F39A8B] transition-colors duration-150">
                            {item.question}
                          </h3>
                        </div>
                      </div>
                      <ChevronDown
                        className={`w-5 h-5 text-white/70 shrink-0 mt-1 transition-transform duration-150 ${
                          isOpen ? 'rotate-180 text-white' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    {isOpen && (
                      <p
                        id={`faq-panel-${item.id}`}
                        className="mt-3 text-sm leading-relaxed text-white/80 max-w-[64ch] pl-11"
                      >
                        {item.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <ScrollCue
              label="Next · Start Your Build"
              onClick={() => scrollToSection(3)}
              className="mt-10"
            />
          </div>
        </section>

        {/* CHAPTER 4: START A PROJECT & CONTACT (Botanical Slate 3D Showcase) */}
        <section
          id="launch"
          ref={(el) => {
            sectionRefs.current[3] = el;
          }}
          className="max-w-7xl mx-auto px-6 sm:px-10 pt-24 pb-36 lg:pt-32"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start max-w-5xl pointer-events-auto">
            <div className="lg:col-span-5 space-y-6">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-white/75">
                  04 · Start a Build
                </p>
                <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-white">
                  Let’s build your next app, website, or startup.
                </h2>
                <p className="mt-4 text-sm sm:text-base leading-relaxed text-white/80">
                  Tell us what you are launching. We reply within 24 hours with a clear technical
                  roadmap, timeline, and fixed milestone estimate.
                </p>
              </div>

              {/* 3D Contact & Capabilities Info Boxes */}
              <div className="space-y-4">
                <Tilt3DCard accentHex="#84D2C5" maxTilt={8}>
                  <div className="p-5 flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0 tilt-parallax-icon">
                      <Mail className="w-4 h-4 text-[#84D2C5]" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs text-white/55">Direct Studio Email</div>
                      <a
                        href="mailto:rlvnexus.india@gmail.com"
                        className="mt-0.5 block font-mono text-sm font-semibold text-white hover:text-[#84D2C5] hover:underline underline-offset-4 truncate transition-colors duration-150"
                      >
                        rlvnexus.india@gmail.com
                      </a>
                    </div>
                  </div>
                </Tilt3DCard>

                <Tilt3DCard accentHex="#9C9EF2" maxTilt={8}>
                  <div className="p-5 flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0 tilt-parallax-icon">
                      <Layers className="w-4 h-4 text-[#9C9EF2]" aria-hidden="true" />
                    </div>
                    <div>
                      <div className="text-xs text-white/55">What We Build</div>
                      <p className="mt-0.5 text-sm font-medium text-white/90 leading-relaxed">
                        Mobile Apps · 3D Websites · SaaS Dashboards · Startup MVPs · Custom Tools
                      </p>
                    </div>
                  </div>
                </Tilt3DCard>

                {/* Interactive Build Estimator (Feature Complexity & Duration Sliders) */}
                <BuildEstimator
                  selectedTrackCount={brief.buildTypes.length}
                  onApplyEstimate={handleApplyEstimate}
                  appliedEstimateText={brief.estimatedBudget || null}
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <Tilt3DCard accentHex="#84D2C5" maxTilt={2} interactiveContent>
                <div className="p-6 sm:p-8">
                  {submittedBrief ? (
                    <div className="py-2 space-y-5" role="status" aria-live="polite">
                      <div className="flex items-start gap-3">
                        <CheckCircle2
                          className="w-6 h-6 text-[#84D2C5] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <div>
                          <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#FFD166] font-semibold">
                            Congratulations
                          </div>
                          <h3 className="text-xl font-bold text-white">
                            Congratulations, {submittedBrief.name}! Brief ready &amp; logged
                          </h3>
                          <p className="mt-1.5 text-sm text-white/80 leading-relaxed">
                            Thanks, <span className="font-semibold text-white">{submittedBrief.name}</span>.
                            Your{' '}
                            <span className="text-white font-medium">
                              {submittedBrief.buildTypes.join(' + ')}
                            </span>{' '}
                            scope is prepared. Our team replies to{' '}
                            <span className="font-mono text-xs text-white">{submittedBrief.email}</span>{' '}
                            within 24 hours.
                          </p>
                        </div>
                      </div>

                      <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-xs space-y-2.5">
                        <div className="flex justify-between gap-4">
                          <span className="text-white/55">Build Track(s)</span>
                          <span className="font-medium text-white text-right">
                            {submittedBrief.buildTypes.join(' · ')}
                          </span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-white/55">Target Window</span>
                          <span className="font-mono text-white text-right">{submittedBrief.timeline}</span>
                        </div>
                        {submittedBrief.estimatedBudget && (
                          <div className="flex justify-between gap-4">
                            <span className="text-white/55">Estimated Budget</span>
                            <span className="font-mono text-[#84D2C5] text-right">
                              {submittedBrief.estimatedBudget}
                            </span>
                          </div>
                        )}
                        {submittedBrief.selectedFeatures.length > 0 && (
                          <div className="pt-2 border-t border-white/10">
                            <div className="text-white/55 mb-1.5">Selected Features</div>
                            <div className="flex flex-wrap gap-1.5">
                              {submittedBrief.selectedFeatures.map((feat) => (
                                <span
                                  key={feat}
                                  className="px-2 py-0.5 rounded-md bg-[#84D2C5]/15 border border-[#84D2C5]/35 text-[#84D2C5] text-[11px] font-medium"
                                >
                                  {feat}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                        {submittedBrief.notes.trim() && (
                          <div className="pt-2 border-t border-white/10">
                            <div className="text-white/55 mb-1">Notes</div>
                            <p className="text-white/85 leading-relaxed">{submittedBrief.notes}</p>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <a
                          href={`mailto:rlvnexus.india@gmail.com?subject=${encodeURIComponent(
                            `Project Brief: ${submittedBrief.buildTypes.join(' + ')} — ${submittedBrief.name}`,
                          )}&body=${encodeURIComponent(formatBriefText(submittedBrief))}`}
                          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#131126] bg-white hover:bg-white/90 rounded-lg transition-colors duration-150"
                        >
                          <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Send Directly in Email App</span>
                        </a>

                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(formatBriefText(submittedBrief)).catch(() => {});
                            setCopiedBrief(true);
                            window.setTimeout(() => setCopiedBrief(false), 1800);
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-white/10 hover:bg-white/15 border border-white/20 rounded-lg transition-colors duration-150 cursor-pointer"
                        >
                          {copiedBrief ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#84D2C5]" aria-hidden="true" />
                              <span>Copied Brief</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Copy Summary</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={triggerDiwaliCelebration}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FFD166] bg-[#FFD166]/15 hover:bg-[#FFD166]/25 border border-[#FFD166]/45 rounded-lg transition-colors duration-150 cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Replay Diwali Skyshots</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setBrief(INITIAL_BRIEF);
                            setTimelineManual(false);
                            setBriefErrors({});
                            setSubmittedBrief(null);
                            setCelebrationActive(false);
                          }}
                          className="px-4 py-2 text-xs font-medium text-white/75 hover:text-white border border-white/15 hover:bg-white/5 rounded-lg transition-colors duration-150 cursor-pointer"
                        >
                          Edit or New Brief
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleBriefSubmit} noValidate className="space-y-5">
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2.5">
                          <span className="text-xs font-medium text-white/80">
                            What are you building?
                          </span>
                          <span className="font-mono text-[11px] text-[#84D2C5]">
                            {brief.buildTypes.length} selected · click to toggle
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-2.5">
                          {BUILD_OPTIONS.map((option) => {
                            const selected = brief.buildTypes.includes(option);
                            return (
                              <button
                                key={option}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => handleToggleBuildOption(option)}
                                className={`relative z-20 inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-xl border transition-all duration-150 cursor-pointer select-none active:translate-y-0.5 ${
                                  selected
                                    ? 'bg-white text-[#131126] border-white shadow-[0_5px_0_rgba(132,210,197,0.55),0_12px_20px_-8px_rgba(0,0,0,0.6)] -translate-y-0.5'
                                    : 'bg-[#191634] text-white/80 border-white/15 shadow-[0_4px_0_rgba(8,7,20,0.9)] hover:text-white hover:border-white/35'
                                }`}
                              >
                                <span
                                  className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 transition-colors ${
                                    selected
                                      ? 'bg-[#131126] border-[#131126] text-[#84D2C5]'
                                      : 'bg-white/5 border-white/25 text-transparent'
                                  }`}
                                  aria-hidden="true"
                                >
                                  <Check className="w-2.5 h-2.5" strokeWidth={3} />
                                </span>
                                {renderBuildOptionIcon(option)}
                                <span>{option}</span>
                              </button>
                            );
                          })}
                        </div>
                        {briefErrors.buildTypes && (
                          <p className="mt-2 flex items-center gap-1.5 text-xs text-[#FCA5A5]">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{briefErrors.buildTypes}</span>
                          </p>
                        )}
                      </div>

                      {/* Dynamic Feature Selector & Scope Preview for Selected Build Track(s) */}
                      <div className="p-4 rounded-xl bg-[#0D0B1E]/75 border border-white/15 space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <div className="text-[11px] font-mono uppercase tracking-wider text-white/50">
                              Recommended Scope &amp; Features
                            </div>
                            <p className="mt-0.5 text-xs text-white/85">
                              {brief.buildTypes.length === 0
                                ? 'Select one or more build options above to view matching features & estimate.'
                                : brief.buildTypes.length > 1
                                  ? `Combined ${brief.buildTypes.length}-track build (App + Web + Cloud)`
                                  : activePrimaryConfig?.sprintSummary}
                            </p>
                          </div>
                          {brief.buildTypes.length > 0 && (
                            <div className="font-mono text-[11px] font-semibold text-[#84D2C5] whitespace-nowrap">
                              {brief.buildTypes.length > 1
                                ? '$9,500 – $25,000 · Custom Bundle'
                                : activePrimaryConfig?.estimate}
                            </div>
                          )}
                        </div>

                        {availableFeatures.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {availableFeatures.map((feature) => {
                              const active = brief.selectedFeatures.includes(feature);
                              return (
                                <button
                                  key={feature}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => handleToggleFeatureChip(feature)}
                                  className={`relative z-20 inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium rounded-lg border transition-colors duration-150 cursor-pointer select-none ${
                                    active
                                      ? 'bg-[#84D2C5]/20 text-white border-[#84D2C5]/70'
                                      : 'bg-white/5 text-white/65 border-white/15 hover:text-white hover:border-white/30'
                                  }`}
                                >
                                  <Check
                                    className={`w-3 h-3 shrink-0 ${active ? 'text-[#84D2C5]' : 'text-white/30'}`}
                                    aria-hidden="true"
                                  />
                                  <span>{feature}</span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="brief-name"
                            className="block text-xs font-medium text-white/75 mb-1.5"
                          >
                            Your Name / Startup
                          </label>
                          <input
                            ref={nameInputRef}
                            id="brief-name"
                            type="text"
                            value={brief.name}
                            onChange={(e) => {
                              setBrief((b) => ({ ...b, name: e.target.value }));
                              if (briefErrors.name) {
                                setBriefErrors((err) => ({ ...err, name: undefined }));
                              }
                            }}
                            placeholder="e.g. Aarav Mehta"
                            className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#0D0B1E]/85 border border-white/15 shadow-[inset_0_2px_6px_rgba(0,0,0,0.55)] text-white placeholder:text-white/40 focus:bg-[#161332] focus:border-[#84D2C5]/60 transition-colors"
                          />
                          {briefErrors.name && (
                            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#FCA5A5]">
                              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>{briefErrors.name}</span>
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="brief-email"
                            className="block text-xs font-medium text-white/75 mb-1.5"
                          >
                            Email Address
                          </label>
                          <input
                            id="brief-email"
                            type="email"
                            value={brief.email}
                            onChange={(e) => {
                              setBrief((b) => ({ ...b, email: e.target.value }));
                              if (briefErrors.email) {
                                setBriefErrors((err) => ({ ...err, email: undefined }));
                              }
                            }}
                            placeholder="you@company.com"
                            className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#0D0B1E]/85 border border-white/15 shadow-[inset_0_2px_6px_rgba(0,0,0,0.55)] text-white placeholder:text-white/40 focus:bg-[#161332] focus:border-[#84D2C5]/60 transition-colors"
                          />
                          {briefErrors.email && (
                            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#FCA5A5]">
                              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>{briefErrors.email}</span>
                            </p>
                          )}
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="brief-timeline"
                          className="block text-xs font-medium text-white/75 mb-1.5"
                        >
                          Target Launch Window
                        </label>
                        <select
                          id="brief-timeline"
                          value={brief.timeline}
                          onChange={(e) => {
                            setTimelineManual(true);
                            setBrief((b) => ({ ...b, timeline: e.target.value }));
                          }}
                          className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#181533] border border-white/15 shadow-[inset_0_2px_6px_rgba(0,0,0,0.45)] text-white"
                        >
                          <option value="2–4 Weeks (Rapid Landing / Prototype)">
                            2–4 Weeks (Rapid Landing / Prototype)
                          </option>
                          <option value="4–8 Weeks (MVP Sprint)">4–8 Weeks (MVP Sprint)</option>
                          <option value="8–12 Weeks (Full App + Web Platform)">
                            8–12 Weeks (Full App + Web Platform)
                          </option>
                          <option value="Ongoing Product Partner">Ongoing Product Partner</option>
                        </select>
                      </div>

                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <label
                            htmlFor="brief-notes"
                            className="text-xs font-medium text-white/75"
                          >
                            Project Details
                          </label>
                          {brief.selectedFeatures.length > 0 && (
                            <span className="text-[11px] font-mono text-white/50">
                              +{brief.selectedFeatures.length} selected features attached
                            </span>
                          )}
                        </div>
                        <textarea
                          id="brief-notes"
                          rows={4}
                          value={brief.notes}
                          onChange={(e) => {
                            setBrief((b) => ({ ...b, notes: e.target.value }));
                            if (briefErrors.notes) {
                              setBriefErrors((err) => ({ ...err, notes: undefined }));
                            }
                          }}
                          placeholder="Share what your app, website, or startup does, key features needed, or links to inspiration."
                          className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#0D0B1E]/85 border border-white/15 shadow-[inset_0_2px_6px_rgba(0,0,0,0.55)] text-white placeholder:text-white/40 focus:bg-[#161332] focus:border-[#84D2C5]/60 transition-colors resize-y"
                        />
                        {briefErrors.notes && (
                          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#FCA5A5]">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{briefErrors.notes}</span>
                          </p>
                        )}
                      </div>

                      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <span className="text-xs text-white/55">
                          Direct to rlvnexus.india@gmail.com
                        </span>
                        <button
                          type="submit"
                          className="px-6 py-2.5 text-sm font-semibold text-[#131126] bg-white hover:bg-white/95 rounded-full shadow-[0_5px_0_rgba(132,210,197,0.55),0_14px_26px_-8px_rgba(0,0,0,0.65)] active:translate-y-0.5 active:shadow-[0_2px_0_rgba(132,210,197,0.55)] transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          Send Project Brief
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </Tilt3DCard>
            </div>
          </div>
        </section>
      </main>
      )}

      {/* Expanded Multi-Column Studio Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-[#110F22]/92 pb-28 pt-14 pointer-events-auto">
        <div className="max-w-7xl mx-auto px-6 sm:px-10">
          {/* Newsletter Subscription Strip */}
          <div className="pb-10 mb-10 border-b border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-md space-y-1.5">
              <div className="font-mono text-[11px] uppercase tracking-wider text-white/50">
                RLV Nexus Dispatch
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white">
                Monthly build notes, 3D web breakdowns &amp; open roles.
              </h3>
              <p className="text-xs text-white/65">
                Zero spam. One concise studio note when we ship new products or open vacancies.
              </p>
            </div>

            <div className="w-full lg:w-auto lg:min-w-[400px]">
              {newsletterStatus === 'success' ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-xs"
                >
                  <div className="flex items-center gap-2 text-white">
                    <CheckCircle2 className="w-4 h-4 text-[#84D2C5] shrink-0" aria-hidden="true" />
                    <span>
                      Subscribed <span className="font-mono text-[#9C9EF2]">{newsletterEmail.trim()}</span>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setNewsletterEmail('');
                      setNewsletterStatus('idle');
                      setNewsletterError(null);
                    }}
                    className="text-white/65 hover:text-white underline underline-offset-4 self-start sm:self-auto"
                  >
                    Use another email
                  </button>
                </div>
              ) : (
                <form onSubmit={handleNewsletterSubmit} noValidate className="space-y-2">
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                    <label htmlFor="footer-newsletter-email" className="sr-only">
                      Email address for RLV Nexus newsletter
                    </label>
                    <input
                      id="footer-newsletter-email"
                      type="email"
                      value={newsletterEmail}
                      disabled={newsletterStatus === 'submitting'}
                      onChange={(e) => {
                        setNewsletterEmail(e.target.value);
                        if (newsletterError) {
                          setNewsletterError(null);
                          setNewsletterStatus('idle');
                        }
                      }}
                      placeholder="founder@company.com"
                      className="flex-1 px-4 py-2.5 text-xs sm:text-sm rounded-full bg-white/5 border border-white/15 text-white placeholder:text-white/40 focus:bg-white/10 disabled:opacity-60"
                    />
                    <button
                      type="submit"
                      disabled={newsletterStatus === 'submitting'}
                      className="px-5 py-2.5 text-xs font-semibold text-[#131126] bg-white hover:bg-white/90 rounded-full transition-colors duration-150 whitespace-nowrap shrink-0 disabled:opacity-60"
                    >
                      {newsletterStatus === 'submitting' ? 'Subscribing...' : 'Subscribe'}
                    </button>
                  </div>
                  {newsletterStatus === 'error' && newsletterError && (
                    <p className="flex items-center gap-1.5 text-xs text-[#FCA5A5] pl-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{newsletterError}</span>
                    </p>
                  )}
                </form>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 text-xs text-white/65">
            {/* Brand & Contact */}
            <div className="lg:col-span-4 space-y-3">
              <div className="inline-flex items-center gap-2 font-bold tracking-[0.12em] text-sm text-white">
                <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path
                    d="M10 1.5L18 6V14L10 18.5L2 14V6L10 1.5Z"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  />
                  <path d="M10 1.5V10M10 10L18 6M10 10L2 6" stroke="currentColor" strokeWidth="1.4" />
                </svg>
                <span>RLV NEXUS</span>
              </div>
              <p className="leading-relaxed text-white/70 max-w-[34ch]">
                Human-crafted product studio building mobile apps, interactive 3D websites,
                startups, and high-retention creator media.
              </p>
              <div className="pt-1 space-y-1">
                <a
                  href="mailto:rlvnexus.india@gmail.com"
                  className="inline-block font-mono text-white/85 hover:text-white hover:underline underline-offset-4"
                >
                  rlvnexus.india@gmail.com
                </a>
                <div className="text-white/45">© 2026 RLV Nexus Studio · India &amp; Remote</div>
              </div>
            </div>

            {/* Studio Navigation */}
            <div className="lg:col-span-2 space-y-3">
              <div className="font-mono text-[11px] uppercase tracking-wider text-white/45">
                Studio
              </div>
              <ul className="space-y-2">
                <li>
                  <button
                    type="button"
                    onClick={() => navigateToPage('home', 0)}
                    className="hover:text-white transition-colors duration-150 text-left"
                  >
                    Overview
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateToPage('home', 1)}
                    className="hover:text-white transition-colors duration-150 text-left"
                  >
                    Apps &amp; Web Work
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateToPage('home', 2)}
                    className="hover:text-white transition-colors duration-150 text-left"
                  >
                    Startup Creator
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={scrollToFounder}
                    className="hover:text-white transition-colors duration-150 text-left"
                  >
                    Founder · Love Vaidya
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateToPage('home', undefined, undefined, true)}
                    className="hover:text-white transition-colors duration-150 text-left"
                  >
                    Process &amp; Pricing FAQ
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateToPage('home', 3)}
                    className="hover:text-white transition-colors duration-150 text-left"
                  >
                    Start a Project
                  </button>
                </li>
              </ul>
            </div>

            {/* Dedicated Service & Creative Pages */}
            <div className="lg:col-span-3 space-y-3">
              <div className="font-mono text-[11px] uppercase tracking-wider text-white/45">
                Dedicated Pages
              </div>
              <ul className="space-y-2">
                {(
                  [
                    { id: 'app-maker', label: 'App & Web Maker Studio' },
                    { id: 'video-editing', label: 'Video Editing Studio' },
                    { id: 'thumbnail-design', label: 'Thumbnail Design Lab' },
                    { id: 'seo-growth', label: 'SEO & Organic Growth' },
                  ] as const
                ).map((item) => {
                  const isCurrent = activePage === item.id;
                  return (
                    <li key={item.id}>
                      <a
                        href={`?page=${item.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          navigateToPage(item.id);
                        }}
                        className={`inline-flex items-center gap-1.5 transition-colors duration-150 ${
                          isCurrent ? 'text-white font-semibold' : 'hover:text-white'
                        }`}
                      >
                        <span>{item.label}</span>
                        <ArrowUpRight className="w-3 h-3 opacity-60" aria-hidden="true" />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Careers, Legal & Social */}
            <div className="lg:col-span-3 space-y-3">
              <div className="font-mono text-[11px] uppercase tracking-wider text-white/45">
                Careers &amp; Legal
              </div>
              <ul className="space-y-2">
                <li>
                  <a
                    href="?page=careers"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateToPage('careers');
                    }}
                    className={`inline-flex items-center gap-1.5 transition-colors duration-150 ${
                      activePage === 'careers' ? 'text-white font-semibold' : 'hover:text-white'
                    }`}
                  >
                    <span>Careers &amp; New Vacancies</span>
                    <span className="font-mono text-[11px] text-[#9C9EF2]">
                      · {CAREER_ROLES.length} Open
                    </span>
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveLegalDoc('terms')}
                    className="hover:text-white transition-colors duration-150 text-left"
                  >
                    Terms of Service
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveLegalDoc('privacy')}
                    className="hover:text-white transition-colors duration-150 text-left"
                  >
                    Privacy Policy
                  </button>
                </li>
              </ul>

              <div className="pt-2 flex items-center gap-5">
                <a
                  href="https://www.linkedin.com/company/rlvnexus"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="RLV Nexus on LinkedIn"
                  className="inline-flex items-center gap-1.5 text-white/75 hover:text-white transition-colors duration-150 whitespace-nowrap"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M18.5 18.5V13.2A3.26 3.26 0 0 0 15.24 9.94C14.39 9.94 13.4 10.46 12.92 11.24V10.13H10.13V18.5H12.92V13.57C12.92 12.8 13.54 12.17 14.31 12.17A1.4 1.4 0 0 1 15.71 13.57V18.5H18.5M6.88 8.56A1.68 1.68 0 0 0 8.56 6.88C8.56 5.95 7.81 5.19 6.88 5.19A1.69 1.69 0 0 0 5.19 6.88C5.19 7.81 5.95 8.56 6.88 8.56M8.27 18.5V10.13H5.5V18.5H8.27Z" />
                  </svg>
                  <span>LinkedIn</span>
                </a>

                <a
                  href="https://github.com/rlvnexus"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="RLV Nexus on GitHub"
                  className="inline-flex items-center gap-1.5 text-white/75 hover:text-white transition-colors duration-150 whitespace-nowrap"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 2A10 10 0 0 0 2 12C2 16.42 4.87 20.17 8.84 21.5C9.34 21.58 9.5 21.27 9.5 21C9.5 20.77 9.5 20.14 9.5 19.31C6.73 19.91 6.14 17.97 6.14 17.97C5.68 16.81 5.03 16.5 5.03 16.5C4.12 15.88 5.1 15.9 5.1 15.9C6.1 15.97 6.63 16.93 6.63 16.93C7.5 18.45 8.97 18 9.54 17.76C9.63 17.11 9.89 16.67 10.17 16.42C7.95 16.17 5.62 15.31 5.62 11.5C5.62 10.39 6 9.5 6.65 8.79C6.55 8.54 6.2 7.5 6.75 6.15C6.75 6.15 7.59 5.88 9.5 7.17C10.29 6.95 11.15 6.84 12 6.84C12.85 6.84 13.71 6.95 14.5 7.17C16.41 5.88 17.25 6.15 17.25 6.15C17.8 7.5 17.45 8.54 17.35 8.79C18 9.5 18.38 10.39 18.38 11.5C18.38 15.32 16.04 16.16 13.81 16.41C14.17 16.72 14.5 17.33 14.5 18.26C14.5 19.6 14.5 20.67 14.5 21C14.5 21.27 14.66 21.59 15.17 21.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z" />
                  </svg>
                  <span>GitHub</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Collapsible Bottom 3D Control Dock */}
      <ControlDock
        activeTheme={activeTheme}
        onSelectTheme={handleManualTheme}
        spread={spread}
        onChangeSpread={handleManualSpread}
        activePreset={activePreset}
        onSelectPreset={handleManualPreset}
        autoScrollSync={autoScrollSync}
        onToggleAutoScroll={() => setAutoScrollSync((prev) => !prev)}
        cameraMode={cameraMode}
        onToggleCameraMode={handleToggleCameraMode}
        activeFocusLabel={STUDIO_FOCUS_POINTS[activeFocusId].label}
        selectedPart={selectedPart}
      />

      {/* Project Inspection Modal */}
      <ProjectModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
        onStartSimilar={(title) => scrollToSection(3, title)}
      />

      {/* Terms & Privacy Modal */}
      <LegalModal
        docType={activeLegalDoc}
        onClose={() => setActiveLegalDoc(null)}
      />

      {/* Full-Screen Diwali Skyshots & Congratulations Celebration */}
      <DiwaliCelebration
        active={celebrationActive}
        triggerKey={celebrationKey}
        recipientName={submittedBrief?.name ?? 'Founder'}
        buildSummary={submittedBrief?.buildTypes.join(' + ') ?? 'Project'}
        muted={celebrationMuted}
        onToggleMute={() => setCelebrationMuted((m) => !m)}
        onReplay={triggerDiwaliCelebration}
        onClose={() => setCelebrationActive(false)}
      />
    </div>
  );
}
