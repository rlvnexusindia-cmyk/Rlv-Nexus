const mobileAppImg = '/src/assets/images/studio_mobile_app_1795409573546.jpg';
const web3dImg = '/src/assets/images/studio_3d_website_1795409573636.jpg';
const startupLaunchImg = '/src/assets/images/studio_startup_launch_1795409574169.jpg';
const customBuilderImg = '/src/assets/images/studio_custom_builder_1795409573206.jpg';
const founderPortraitImg = '/src/assets/images/founder_love_vaidya_1795411542027.jpg';

export interface ColorThemeConfig {
  id: string;
  name: string;
  code: string;
  sectionLabel: string;
  targetSpread: number;
  targetPreset: 'hero' | 'orbital' | 'closeup';
  bgTop: string;
  bgBottom: string;
  fogColor: string;
  primaryHex: string;
  accentLightHex: string;
  deepShadowHex: string;
  stripeBaseHex: string;
  stripeBandHex: string;
  ringHex: string;
  keyLightHex: string;
  rimLightHex: string;
}

export type CameraMode = 'orbital' | 'focus';

export type StudioFocusId =
  | 'overview'
  | 'cap-01'
  | 'cap-02'
  | 'cap-03'
  | 'cap-04'
  | 'builds'
  | 'startup'
  | 'founder'
  | 'launch';

export interface StudioFocusPoint {
  id: StudioFocusId;
  label: string;
  bodyId: string;
  cameraOffset: [number, number, number];
  targetBiasX: number;
}

export interface CameraPreset {
  id: 'hero' | 'orbital' | 'closeup';
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export type ProjectDiscipline = 'Mobile Apps' | 'Web & 3D' | 'Startup MVPs';

export interface ProjectMilestone {
  phase: string;
  startOffset: number;
  duration: number;
  weekLabel: string;
  focus: string;
  color: string;
}

export interface NexusProject {
  id: string;
  title: string;
  category: ProjectDiscipline;
  timeline: string;
  totalWeeks: number;
  stack: string;
  iconKey: 'mobile' | 'web' | 'startup' | 'workspace';
  accentHex: string;
  image: string;
  imageAlt: string;
  plainResult: string;
  summary: string;
  outcome: string;
  deliverables: string[];
  milestones: ProjectMilestone[];
}

export interface StudioCapability {
  index: string;
  iconKey: 'mobile' | 'web' | 'startup' | 'builder';
  accentHex: string;
  image: string;
  imageAlt: string;
  plainSummary: string;
  title: string;
  subtitle: string;
  description: string;
  tags: string;
  turnaround: string;
  backDeliverables: string[];
}

export const STARTUP_VISUAL_PREVIEW = {
  image: startupLaunchImg,
  alt: 'Founder desk showing live startup revenue and active users on laptop, companion mobile app, and 0-to-1 launch rocket sculpture',
};

export const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'hero',
    label: 'Hero Frame',
    position: [0.4, 0.3, 9.6],
    target: [1.35, -0.05, 0],
  },
  {
    id: 'orbital',
    label: 'Elevated Angle',
    position: [4.2, 4.4, 8.2],
    target: [1.6, 0.0, 0],
  },
  {
    id: 'closeup',
    label: 'Macro Detail',
    position: [2.4, 0.5, 5.4],
    target: [2.1, -0.1, 0.2],
  },
];

export const STUDIO_FOCUS_POINTS: Record<StudioFocusId, StudioFocusPoint> = {
  overview: {
    id: 'overview',
    label: 'Studio Overview',
    bodyId: 'hero-cube',
    cameraOffset: [-0.85, 0.05, 9.4],
    targetBiasX: 0.15,
  },
  'cap-01': {
    id: 'cap-01',
    label: '01 · Mobile App Maker',
    bodyId: 'periwinkle-cube',
    cameraOffset: [-0.95, 0.95, 4.9],
    targetBiasX: -0.75,
  },
  'cap-02': {
    id: 'cap-02',
    label: '02 · 3D Websites & Web',
    bodyId: 'meridian-sphere',
    cameraOffset: [0.85, 0.65, 4.75],
    targetBiasX: -0.7,
  },
  'cap-03': {
    id: 'cap-03',
    label: '03 · Startup Creator',
    bodyId: 'concentric-sphere',
    cameraOffset: [-1.15, 0.45, 5.0],
    targetBiasX: -0.65,
  },
  'cap-04': {
    id: 'cap-04',
    label: '04 · Custom Builders',
    bodyId: 'shadow-cube',
    cameraOffset: [0.95, -0.35, 5.25],
    targetBiasX: -0.7,
  },
  builds: {
    id: 'builds',
    label: 'Shipped Builds',
    bodyId: 'cutout-ring',
    cameraOffset: [-1.05, 0.85, 5.8],
    targetBiasX: -0.55,
  },
  startup: {
    id: 'startup',
    label: '0-to-1 Launch',
    bodyId: 'upper-orb',
    cameraOffset: [-1.1, 0.75, 5.9],
    targetBiasX: -0.65,
  },
  founder: {
    id: 'founder',
    label: 'Founder · Love Vaidya',
    bodyId: 'hero-cube',
    cameraOffset: [0.9, 0.55, 5.6],
    targetBiasX: -0.5,
  },
  launch: {
    id: 'launch',
    label: 'Start a Build',
    bodyId: 'hero-cube',
    cameraOffset: [-0.8, 0.15, 8.9],
    targetBiasX: 0.1,
  },
};

export const COLOR_THEMES: ColorThemeConfig[] = [
  {
    id: 'very-peri',
    name: 'Very Peri',
    code: '01 · Overview',
    sectionLabel: 'Studio Vision',
    targetSpread: 0.0,
    targetPreset: 'hero',
    bgTop: '#36337C',
    bgBottom: '#1F1C52',
    fogColor: '#25225C',
    primaryHex: '#352D7A',
    accentLightHex: '#9C9EF2',
    deepShadowHex: '#151332',
    stripeBaseHex: '#433C96',
    stripeBandHex: '#9A9DF2',
    ringHex: '#8E91E6',
    keyLightHex: '#E0E2FF',
    rimLightHex: '#7D82FF',
  },
  {
    id: 'cobalt-mineral',
    name: 'Cobalt Mineral',
    code: '02 · Apps & Web',
    sectionLabel: 'App & Web Maker',
    targetSpread: 0.48,
    targetPreset: 'orbital',
    bgTop: '#16356B',
    bgBottom: '#0B1B3E',
    fogColor: '#102652',
    primaryHex: '#193C7D',
    accentLightHex: '#7DC3FA',
    deepShadowHex: '#0A152C',
    stripeBaseHex: '#2352A3',
    stripeBandHex: '#93D0FF',
    ringHex: '#73B7F0',
    keyLightHex: '#E3F2FF',
    rimLightHex: '#4EA8FF',
  },
  {
    id: 'crimson-dusk',
    name: 'Vermilion Dusk',
    code: '03 · Startups',
    sectionLabel: 'Startup Creator',
    targetSpread: 0.82,
    targetPreset: 'closeup',
    bgTop: '#4A203A',
    bgBottom: '#230F21',
    fogColor: '#321629',
    primaryHex: '#59233F',
    accentLightHex: '#F39A8B',
    deepShadowHex: '#1D0C1A',
    stripeBaseHex: '#782F4E',
    stripeBandHex: '#F7B0A3',
    ringHex: '#E68B7E',
    keyLightHex: '#FFE8E3',
    rimLightHex: '#FF7D6B',
  },
  {
    id: 'emerald-sage',
    name: 'Botanical Slate',
    code: '04 · Launch',
    sectionLabel: 'Start a Project',
    targetSpread: 0.18,
    targetPreset: 'hero',
    bgTop: '#183C3B',
    bgBottom: '#0C2022',
    fogColor: '#122B2C',
    primaryHex: '#1D4C4A',
    accentLightHex: '#84D2C5',
    deepShadowHex: '#0A191B',
    stripeBaseHex: '#25615D',
    stripeBandHex: '#9DE2D6',
    ringHex: '#76C7B9',
    keyLightHex: '#E4FAF6',
    rimLightHex: '#52D1BE',
  },
];

export const STUDIO_METRICS = [
  { value: '45+', label: 'Apps & Web Platforms Shipped' },
  { value: '18', label: 'Startups Launched from Zero' },
  { value: '4–8 Wks', label: 'Average MVP to Production' },
  { value: '99.9%', label: 'Uptime Across Client Builds' },
];

export const STUDIO_CAPABILITIES: StudioCapability[] = [
  {
    index: '01',
    iconKey: 'mobile',
    accentHex: '#9C9EF2',
    image: mobileAppImg,
    imageAlt: 'Smartphone displaying an easy-to-use shopping cart, digital wallet, and live order status mobile app',
    plainSummary: 'Your own mobile app on Google Play & Apple App Store',
    title: 'Mobile App Maker (iOS & Android)',
    subtitle: 'Shopping apps, payment wallets, delivery & booking apps',
    description:
      'We build smooth mobile apps for both Android and iPhone—complete with login, UPI/card payments, live order alerts, and store publishing.',
    tags: 'Android & iPhone · UPI & Card Payments · Play Store Ready',
    turnaround: '6–10 Weeks Launch',
    backDeliverables: [
      'Android APK + Apple App Store setup',
      'OTP / Google login & UPI / Razorpay / Stripe checkout',
      'Live push notifications & admin control panel',
    ],
  },
  {
    index: '02',
    iconKey: 'web',
    accentHex: '#7DC3FA',
    image: web3dImg,
    imageAlt: 'Laptop displaying an interactive 3D product showcase website',
    plainSummary: 'Fast modern websites & 3D product sites that win customers',
    title: 'Websites & 3D Interactive Web Apps',
    subtitle: 'Business websites, 3D product showcases & online stores',
    description:
      'From clean company websites to interactive 3D showcases people can rotate and explore—built to load fast on every phone and laptop.',
    tags: 'Business Websites · 3D Product Views · Online Stores',
    turnaround: '2–5 Weeks Launch',
    backDeliverables: [
      'Interactive 3D product viewer or custom WebGL hero',
      'Mobile-first fast layout + full Google SEO tags',
      'Contact forms, booking flows & analytics tracking',
    ],
  },
  {
    index: '03',
    iconKey: 'startup',
    accentHex: '#F39A8B',
    image: startupLaunchImg,
    imageAlt: 'Startup launch desk with growth metrics on laptop, companion mobile app, and 0-to-1 rocket',
    plainSummary: 'Turn your raw business idea into a real online startup',
    title: 'Startup Creator (Zero to Launch)',
    subtitle: 'Full tech partner for new founders starting from scratch',
    description:
      'Bring a rough idea on paper. We design your logo feel, build your app and website, set up user accounts and payments, and launch weekly.',
    tags: 'Idea to Launch · App + Website · Payments & Cloud',
    turnaround: '4–8 Weeks MVP',
    backDeliverables: [
      'Brand visuals, UI screens & clickable phone prototype',
      'Customer app + founder web dashboard built together',
      'Weekly Friday demos + 100% code & account ownership',
    ],
  },
  {
    index: '04',
    iconKey: 'builder',
    accentHex: '#84D2C5',
    image: customBuilderImg,
    imageAlt: 'Tablet showing a clean business calendar, customer order pipeline, and paid invoice tracker',
    plainSummary: 'Replace paper registers & messy sheets with simple software',
    title: 'Custom Business Tools & Portals',
    subtitle: 'Booking systems, billing dashboards, CRM & team automation',
    description:
      'Need software built just for your shop, clinic, agency, or fleet? We create easy dashboards that manage bookings, invoices, and staff in one place.',
    tags: 'Bookings & Billing · Client Portals · Auto WhatsApp / Email',
    turnaround: '3–6 Weeks Launch',
    backDeliverables: [
      'Staff logins, role permissions & live activity logs',
      'Automated PDF bills, appointment calendar & alerts',
      'Exportable Excel/CSV reports & WhatsApp/Email hooks',
    ],
  },
];

export const EIGHT_WEEK_MVP_MILESTONES: ProjectMilestone[] = [
  {
    phase: '01. Blueprint & Schema',
    startOffset: 0,
    duration: 1.5,
    weekLabel: 'Wk 1–2',
    focus: 'User flows, database schema & technical architecture',
    color: '#9C9EF2',
  },
  {
    phase: '02. UI & 3D Prototype',
    startOffset: 1,
    duration: 2,
    weekLabel: 'Wk 2–3',
    focus: 'Design system, interactive 3D hero & mobile screens',
    color: '#7DC3FA',
  },
  {
    phase: '03. Core App & APIs',
    startOffset: 2.5,
    duration: 3.5,
    weekLabel: 'Wk 3–6',
    focus: 'Full-stack features, auth, payments & real-time sync',
    color: '#F39A8B',
  },
  {
    phase: '04. QA & Launch',
    startOffset: 5.5,
    duration: 2.5,
    weekLabel: 'Wk 6–8',
    focus: 'Load testing, store submission & production cutover',
    color: '#84D2C5',
  },
];

export const NEXUS_PROJECTS: NexusProject[] = [
  {
    id: 'findeck-app',
    title: 'FinDeck Mobile & Web Ledger',
    category: 'Mobile Apps',
    timeline: '7 Weeks',
    totalWeeks: 7,
    stack: 'Android + iOS App · Web Ledger',
    iconKey: 'mobile',
    accentHex: '#9C9EF2',
    image: mobileAppImg,
    imageAlt: 'FinDeck mobile ledger and digital wallet app preview',
    plainResult: '12,000+ monthly active business users on mobile',
    summary:
      'An easy cashflow, UPI payment, and instant bill-making mobile app built for Indian creators and small businesses.',
    outcome: 'Scaled to 12,000+ active monthly founders within 60 days of App Store release.',
    deliverables: [
      'iOS & Android mobile app',
      'UPI & automated invoice links',
      'Real-time expense categorization',
    ],
    milestones: [
      {
        phase: '01. Scope & Ledger',
        startOffset: 0,
        duration: 1,
        weekLabel: 'Wk 1',
        focus: 'UPI payout flows, double-entry schema & auth spec',
        color: '#9C9EF2',
      },
      {
        phase: '02. Mobile UI Kit',
        startOffset: 1,
        duration: 2,
        weekLabel: 'Wk 2–3',
        focus: 'Gesture-driven screens & invoice template system',
        color: '#7DC3FA',
      },
      {
        phase: '03. App & Sync API',
        startOffset: 2.5,
        duration: 3,
        weekLabel: 'Wk 3–5.5',
        focus: 'React Native build, offline cache & webhook billing',
        color: '#F39A8B',
      },
      {
        phase: '04. Store Release',
        startOffset: 5.5,
        duration: 1.5,
        weekLabel: 'Wk 6–7',
        focus: 'TestFlight beta, Play Store review & production launch',
        color: '#84D2C5',
      },
    ],
  },
  {
    id: 'kinetix-3d-web',
    title: 'Veloce Audio 3D Launch Site',
    category: 'Web & 3D',
    timeline: '5 Weeks',
    totalWeeks: 5,
    stack: '3D Website · Live Color Switcher',
    iconKey: 'web',
    accentHex: '#7DC3FA',
    image: web3dImg,
    imageAlt: 'Veloce Audio 3D interactive product showcase website preview',
    plainResult: '2.4x more product orders than their old flat site',
    summary:
      'Interactive 3D website where buyers spin headphones in 360°, peek inside the parts, and change colors before ordering.',
    outcome: 'Increased pre-order conversion rate by 2.4x compared to the previous static store.',
    deliverables: [
      'Real-time Three.js product stage',
      'Scroll-driven acoustic breakdown',
      'Direct checkout integration',
    ],
    milestones: [
      {
        phase: '01. Storyboard & CAD',
        startOffset: 0,
        duration: 1,
        weekLabel: 'Wk 1',
        focus: 'Mesh optimization, LOD budgets & scroll choreography',
        color: '#9C9EF2',
      },
      {
        phase: '02. PBR Shaders',
        startOffset: 1,
        duration: 1.5,
        weekLabel: 'Wk 2–2.5',
        focus: 'Anodized metal lighting rig & procedural textures',
        color: '#7DC3FA',
      },
      {
        phase: '03. Web & Checkout',
        startOffset: 2,
        duration: 2,
        weekLabel: 'Wk 3–4',
        focus: 'React viewport, finish switcher & pre-order cart',
        color: '#F39A8B',
      },
      {
        phase: '04. Perf Tuning',
        startOffset: 4,
        duration: 1,
        weekLabel: 'Wk 5',
        focus: 'Mobile WebGL profiling & CDN edge deployment',
        color: '#84D2C5',
      },
    ],
  },
  {
    id: 'cartloop-startup',
    title: 'ParcelGrid Logistics Startup MVP',
    category: 'Startup MVPs',
    timeline: '6 Weeks',
    totalWeeks: 6,
    stack: 'Driver App · Owner Website · Live Map',
    iconKey: 'startup',
    accentHex: '#F39A8B',
    image: startupLaunchImg,
    imageAlt: 'ParcelGrid logistics startup mobile app and live tracking dashboard preview',
    plainResult: '35 local shopkeepers onboarded & funded at launch',
    summary:
      'Complete delivery startup built from zero: company branding, rider phone app, shopkeeper web panel, and live parcel map.',
    outcome: 'Helped the founding team close their seed round with 35 onboarded local merchants.',
    deliverables: [
      'Founder brand & design system',
      'Merchant web portal & driver app',
      'Automated dispatch notifications',
    ],
    milestones: [
      {
        phase: '01. Brand & Dispatch',
        startOffset: 0,
        duration: 1.5,
        weekLabel: 'Wk 1–1.5',
        focus: 'Identity system, courier routing & merchant specs',
        color: '#9C9EF2',
      },
      {
        phase: '02. Portal & Driver UI',
        startOffset: 1,
        duration: 1.5,
        weekLabel: 'Wk 2–2.5',
        focus: 'Live tracking map UX & order status screens',
        color: '#7DC3FA',
      },
      {
        phase: '03. Backend & Maps',
        startOffset: 2.5,
        duration: 2.5,
        weekLabel: 'Wk 3–5',
        focus: 'Dispatch engine, SMS alerts & merchant dashboard',
        color: '#F39A8B',
      },
      {
        phase: '04. Pilot Launch',
        startOffset: 5,
        duration: 1,
        weekLabel: 'Wk 6',
        focus: '35-merchant onboarding & live field telemetry QA',
        color: '#84D2C5',
      },
    ],
  },
  {
    id: 'forma-saas',
    title: 'Forma Studio Client Workspace',
    category: 'Web & 3D',
    timeline: '4 Weeks',
    totalWeeks: 4,
    stack: 'Client Portal · File Approvals · Billing',
    iconKey: 'workspace',
    accentHex: '#84D2C5',
    image: customBuilderImg,
    imageAlt: 'Forma Studio client booking and invoice approval dashboard preview',
    plainResult: 'Cut client review waiting time from 9 days to 48 hrs',
    summary:
      'A simple online client portal where customers view designs, leave comments, approve work, and pay bills—no messy email threads.',
    outcome: 'Cut client review cycles from 9 days down to 48 hours across 14 studios.',
    deliverables: [
      'Role-based client portals',
      'Versioned file & feedback pins',
      'Automated milestone billing',
    ],
    milestones: [
      {
        phase: '01. Data & Auth Flow',
        startOffset: 0,
        duration: 1,
        weekLabel: 'Wk 1',
        focus: 'Workspace permissions & versioned asset schema',
        color: '#9C9EF2',
      },
      {
        phase: '02. Review Canvas',
        startOffset: 0.75,
        duration: 1.25,
        weekLabel: 'Wk 1–2',
        focus: 'Pin-on-canvas feedback UI & file diff viewer',
        color: '#7DC3FA',
      },
      {
        phase: '03. Billing & Sync',
        startOffset: 2,
        duration: 1.25,
        weekLabel: 'Wk 3',
        focus: 'Milestone invoice triggers & cloud storage',
        color: '#F39A8B',
      },
      {
        phase: '04. Studio Rollout',
        startOffset: 3.25,
        duration: 0.75,
        weekLabel: 'Wk 4',
        focus: 'Multi-studio onboarding & production deploy',
        color: '#84D2C5',
      },
    ],
  },
];

export const STARTUP_STEPS = [
  {
    step: '01',
    iconKey: 'blueprint' as const,
    plainTag: 'Week 1 · Plan Your Idea',
    title: 'Simple Plan, Screen Sketch & Roadmap',
    detail:
      'In week one, we sit with you to map every screen of your app or website in plain language—cutting extra clutter so your first version launches quickly.',
  },
  {
    step: '02',
    iconKey: 'prototype' as const,
    plainTag: 'Week 2–3 · See How It Looks',
    title: 'Visual Screens & Interactive 3D Preview',
    detail:
      'Before coding everything, you see clickable mobile screens and 3D web previews on your own phone so you know exactly how your product will feel.',
  },
  {
    step: '03',
    iconKey: 'launch' as const,
    plainTag: 'Week 4–8 · Build & Go Live',
    title: 'Real App, Website, Payments & Store Launch',
    detail:
      'We build the real software, connect UPI/card payments and logins, test on real phones, and launch it live on Google Play, Apple App Store, and the web.',
  },
];

export const BUILD_OPTIONS = [
  'Mobile App (iOS & Android)',
  '3D / Interactive Website',
  'Full Startup MVP Launch',
  'SaaS Dashboard / Web App',
  'Custom Business Tool',
];

export interface BuildTrackMeta {
  recommendedTimeline: string;
  estimate: string;
  sprintSummary: string;
  accentHex: string;
  features: string[];
}

export const BUILD_CONFIGURATIONS: Record<string, BuildTrackMeta> = {
  'Mobile App (iOS & Android)': {
    recommendedTimeline: '8–12 Weeks (Full App + Web Platform)',
    estimate: '$6,500 – $16,000 · Fixed Milestones',
    sprintSummary: 'Android + iPhone app with OTP login, UPI/card checkout & store launch',
    accentHex: '#9C9EF2',
    features: [
      'OTP & Google Login',
      'UPI / Card Checkout',
      'Push Notifications',
      'Live Order Tracking',
      'Admin Web Panel',
      'Play & App Store Launch',
    ],
  },
  '3D / Interactive Website': {
    recommendedTimeline: '2–4 Weeks (Rapid Landing / Prototype)',
    estimate: '$3,200 – $7,500 · Fixed Milestones',
    sprintSummary: 'Interactive 3D showcase, mobile speed optimization & Google SEO',
    accentHex: '#7DC3FA',
    features: [
      'Interactive 3D Product View',
      'Scroll Animations',
      'Booking & Lead Form',
      'Technical Google SEO',
      'CMS / Blog Publishing',
      'Analytics & Speed Tuning',
    ],
  },
  'Full Startup MVP Launch': {
    recommendedTimeline: '4–8 Weeks (MVP Sprint)',
    estimate: '$8,500 – $22,000 · Fixed Milestones',
    sprintSummary: 'Complete 0-to-1 launch: brand identity, app + website, payments & cloud',
    accentHex: '#F39A8B',
    features: [
      'Brand & Logo Direction',
      'Mobile App + Website',
      'User Accounts & Roles',
      'Razorpay / Stripe Billing',
      'Founder Metrics Dashboard',
      'Weekly Friday Staging Demos',
    ],
  },
  'SaaS Dashboard / Web App': {
    recommendedTimeline: '4–8 Weeks (MVP Sprint)',
    estimate: '$5,500 – $14,000 · Fixed Milestones',
    sprintSummary: 'Multi-user cloud SaaS platform with charts, billing & custom APIs',
    accentHex: '#84D2C5',
    features: [
      'Multi-User Team Roles',
      'Live Charts & Reports',
      'Subscription Billing',
      'Custom REST / Webhooks',
      'CSV / PDF Export',
      'Cloud Auth & Security',
    ],
  },
  'Custom Business Tool': {
    recommendedTimeline: '4–8 Weeks (MVP Sprint)',
    estimate: '$4,000 – $11,000 · Fixed Milestones',
    sprintSummary: 'Bespoke booking engine, automated invoices & customer alerts',
    accentHex: '#84D2C5',
    features: [
      'Automated Invoicing',
      'WhatsApp & Email Alerts',
      'Inventory & Order Pipeline',
      'Client Approval Portal',
      'Staff Access Controls',
      'Spreadsheet Import / Sync',
    ],
  },
};

export type FaqTopic = 'Build Process' | 'Pricing' | 'Timelines';

export interface FaqItem {
  id: string;
  topic: FaqTopic;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-process',
    topic: 'Build Process',
    question: 'How does the RLV Nexus build process work from day one?',
    answer:
      'Every project starts with a focused 5-day blueprint week where we map user flows, screen wireframes, and database architecture. Once approved, we build in weekly demoable sprints—so you test real staging links and TestFlight builds every Friday rather than waiting months for a final reveal.',
  },
  {
    id: 'faq-pricing',
    topic: 'Pricing',
    question: 'How do you structure pricing—fixed scope or hourly billing?',
    answer:
      'We work primarily on transparent fixed-milestone pricing agreed before a single line of code is written. Typical interactive 3D websites start around $3,500, while full startup MVPs (web + mobile app + backend) range between $8,000 and $22,000 split across three clear delivery milestones.',
  },
  {
    id: 'faq-timelines',
    topic: 'Timelines',
    question: 'How long does it take to launch a mobile app, 3D site, or startup MVP?',
    answer:
      'Interactive 3D brand websites and landing systems typically ship in 2 to 4 weeks. Focused startup MVPs and SaaS dashboards launch in 4 to 8 weeks, while dual-platform iOS and Android applications with custom APIs generally take 6 to 10 weeks including store review.',
  },
  {
    id: 'faq-ownership',
    topic: 'Build Process',
    question: 'Do we own 100% of the source code, 3D assets, and designs?',
    answer:
      'Yes. On final milestone completion, every repository, Figma file, custom Three.js shader, and cloud deployment config is transferred directly to your organization GitHub and cloud accounts with zero proprietary lock-in.',
  },
  {
    id: 'faq-3d-perf',
    topic: 'Build Process',
    question: 'Will a 3D interactive website still run fast on mobile phones?',
    answer:
      'Yes. We build procedural WebGL scenes with GPU/software-renderer detection, adaptive pixel ratios, and lightweight geometry budgets so pages stay responsive on mid-range phones while gracefully falling back if hardware acceleration is disabled.',
  },
  {
    id: 'faq-post-launch',
    topic: 'Timelines',
    question: 'What happens after launch if we need new features or updates?',
    answer:
      'Every shipped build includes 30 days of post-launch bug fixes and stability monitoring at no extra charge. After that, teams either take over internally with our documentation or stay on a flexible monthly sprint retainer for new product iterations.',
  },
];

export interface FounderPillar {
  id: 'mobile' | 'webgl' | 'startup';
  step: string;
  title: string;
  accentHex: string;
  summary: string;
  metric: string;
  cubeRotation: { x: number; y: number };
}

export interface FounderProfile {
  name: string;
  role: string;
  studio: string;
  location: string;
  email: string;
  image: string;
  imageAlt: string;
  headline: string;
  bio: string;
  quote: string;
  highlights: { label: string; value: string }[];
  pillars: FounderPillar[];
}

export const FOUNDER_PROFILE: FounderProfile = {
  name: 'Love Vaidya',
  role: 'Founder & Principal Product Architect',
  studio: 'RLV Nexus',
  location: 'India · Shipping Worldwide',
  email: 'rlvnexus.india@gmail.com',
  image: founderPortraitImg,
  imageAlt:
    'Love Vaidya, Founder of RLV Nexus, standing beside an architectural walnut studio desk with a geometric 3D wireframe sculpture behind him',
  headline: 'Direct founder-led engineering—from rough sketch to live app, 3D site & startup.',
  bio: 'Love Vaidya founded RLV Nexus with a simple standard: founders should never have to chase middlemen to get great software shipped. Every mobile app, interactive 3D website, and 0-to-1 startup build is architected hands-on with weekly Friday demos, clean code ownership, and fixed milestones.',
  quote:
    'We treat every client startup like our own first launch—fast visual clarity, real payments, and zero bloated timelines.',
  highlights: [
    { label: 'Direct Access', value: 'Founder-Led Sprints' },
    { label: 'Weekly Cadence', value: 'Live Friday Builds' },
    { label: 'Full Ownership', value: '100% Source & IP' },
  ],
  pillars: [
    {
      id: 'mobile',
      step: '01',
      title: 'Mobile Craft',
      accentHex: '#9C9EF2',
      summary:
        'Smooth iOS & Android apps designed around real user habits, instant UPI/card checkouts, and reliable store publishing.',
      metric: 'Google Play + App Store Ready',
      cubeRotation: { x: -18, y: 32 },
    },
    {
      id: 'webgl',
      step: '02',
      title: 'Interactive 3D Web',
      accentHex: '#7DC3FA',
      summary:
        'Custom Three.js and spatial UI systems tuned to run smoothly on everyday smartphones as well as desktop displays.',
      metric: '60 FPS Adaptive WebGL',
      cubeRotation: { x: 24, y: -52 },
    },
    {
      id: 'startup',
      step: '03',
      title: 'Zero-to-One Launch',
      accentHex: '#F39A8B',
      summary:
        'Logo direction, customer app, founder admin dashboard, and cloud infrastructure unified under one accountable studio.',
      metric: '4–8 Week MVP Delivery',
      cubeRotation: { x: -22, y: 128 },
    },
  ],
};


