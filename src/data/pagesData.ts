export type SubPageId =
  | 'careers'
  | 'video-editing'
  | 'thumbnail-design'
  | 'seo-growth'
  | 'app-maker';

export interface CareerRole {
  id: string;
  title: string;
  department: 'Engineering' | 'Media & Creative' | 'Growth';
  type: string;
  location: string;
  compensation: string;
  summary: string;
  requirements: string[];
}

export interface ServicePageSpec {
  id: Exclude<SubPageId, 'careers'>;
  kicker: string;
  title: string;
  subtitle: string;
  themeId: string;
  highlights: { label: string; value: string }[];
  offerings: {
    index: string;
    title: string;
    turnaround: string;
    description: string;
    deliverables: string[];
  }[];
  processNote: string;
}

export const CAREER_ROLES: CareerRole[] = [
  {
    id: 'role-3d-web',
    title: 'React & Three.js Creative Developer',
    department: 'Engineering',
    type: 'Full-Time',
    location: 'Remote (India / Global)',
    compensation: '₹12L – ₹20L / yr',
    summary:
      'Build interactive 3D websites, custom WebGL shaders, and fluid React interfaces for global startup launches.',
    requirements: [
      '2+ years with React, TypeScript, and Tailwind CSS',
      'Hands-on Three.js / WebGL lighting, materials, and performance profiling',
      'Strong eye for typography, motion curves, and clean component architecture',
    ],
  },
  {
    id: 'role-mobile-rn',
    title: 'Mobile App Engineer (React Native)',
    department: 'Engineering',
    type: 'Full-Time',
    location: 'Remote (India)',
    compensation: '₹10L – ₹18L / yr',
    summary:
      'Ship polished iOS and Android consumer apps from wireframe to App Store and Play Store release.',
    requirements: [
      'Experience shipping production React Native apps with TypeScript',
      'Familiarity with offline storage, push notifications, and payment SDKs',
      'Clean debugging habits across iOS Xcode and Android Studio',
    ],
  },
  {
    id: 'role-video-editor',
    title: 'Video Editor & Motion Storyteller',
    department: 'Media & Creative',
    type: 'Full-Time / Contract',
    location: 'Remote (India)',
    compensation: '₹6L – ₹12L / yr',
    summary:
      'Cut high-retention YouTube founder stories, SaaS product launch reels, and crisp UI motion explainers.',
    requirements: [
      'Strong pacing in Premiere Pro, DaVinci Resolve, and After Effects',
      'Clean sound design, kinetic typography, and color grading taste',
      'Portfolio of long-form tech/startup videos or short-form launch reels',
    ],
  },
  {
    id: 'role-thumbnail-designer',
    title: 'Thumbnail & Visual Brand Designer',
    department: 'Media & Creative',
    type: 'Full-Time / Contract',
    location: 'Remote',
    compensation: '₹5L – ₹10L / yr',
    summary:
      'Craft scroll-stopping YouTube thumbnails, product launch visuals, and social identity kits with clear visual hierarchy.',
    requirements: [
      'Mastery of Photoshop, Figma, lighting compositing, and expression framing',
      'Understanding of CTR visual contrast and mobile-first readability',
      'Ability to iterate 2–3 distinct thumbnail concepts per episode rapidly',
    ],
  },
  {
    id: 'role-seo-specialist',
    title: 'Technical SEO & Organic Growth Lead',
    department: 'Growth',
    type: 'Full-Time',
    location: 'Remote (India)',
    compensation: '₹7L – ₹13L / yr',
    summary:
      'Architect search-first site structures, programmatic landing pages, and Core Web Vitals optimization for client startups.',
    requirements: [
      'Proven results scaling organic traffic for SaaS, apps, or B2B sites',
      'Deep knowledge of Schema.org JSON-LD, internal linking, and Search Console',
      'Comfortable collaborating directly with frontend engineers on metadata & SSR',
    ],
  },
];

export const SERVICE_PAGES: Record<Exclude<SubPageId, 'careers'>, ServicePageSpec> = {
  'video-editing': {
    id: 'video-editing',
    kicker: 'RLV NEXUS MEDIA · VIDEO EDITING STUDIO',
    title: 'High-retention video editing for founders, creators & launches.',
    subtitle:
      'From crisp SaaS launch trailers and UI motion demos to long-form YouTube storytelling and vertical reels—edited for pace, clarity, and audience retention.',
    themeId: 'crimson-dusk',
    highlights: [
      { label: 'Average Cut Turnaround', value: '48–72 Hrs' },
      { label: 'Short & Long Formats', value: '4K Mastering' },
      { label: 'Motion & Sound Mix', value: 'Included' },
      { label: 'Revision Rounds', value: 'Unlimited' },
    ],
    offerings: [
      {
        index: '01',
        title: 'Product Launch & SaaS Demo Reels',
        turnaround: '4–6 Days',
        description:
          'Turn screen recordings and 3D renders into sharp 60-second launch films with kinetic callouts and clean audio.',
        deliverables: [
          'Custom UI zoom & cursor choreography',
          'Sound effects & licensed score mixing',
          '16:9 web + 9:16 social aspect exports',
        ],
      },
      {
        index: '02',
        title: 'YouTube Long-Form & Documentary Cuts',
        turnaround: '72 Hours',
        description:
          'Narrative-first pacing, subtle B-roll layering, chapter cards, and clean color grading tailored for tech and founder channels.',
        deliverables: [
          'Hook engineering in first 30 seconds',
          'Custom motion graphics & lower thirds',
          'Full 4K master + subtitle SRT files',
        ],
      },
      {
        index: '03',
        title: 'Monthly Reels & Shorts Retainer',
        turnaround: 'Weekly Batch',
        description:
          'Consistent vertical video production for founders building daily distribution on Instagram, YouTube Shorts, and LinkedIn.',
        deliverables: [
          '12 to 20 edited vertical clips / month',
          'Clean custom caption styling (non-cliché)',
          'Dedicated frame-accurate review link',
        ],
      },
    ],
    processNote:
      'Upload raw footage via Drive or Frame.io, review time-stamped cuts within 48–72 hours, and publish cleanly without managing freelance chaos.',
  },
  'thumbnail-design': {
    id: 'thumbnail-design',
    kicker: 'RLV NEXUS CREATIVE · THUMBNAIL & CTR LAB',
    title: 'Thumbnail design engineered for instant clarity and clicks.',
    subtitle:
      'A great video fails if nobody clicks. We design clean, high-contrast thumbnails with disciplined composition, studio lighting, and 3-word visual hooks.',
    themeId: 'cobalt-mineral',
    highlights: [
      { label: 'Concept Turnaround', value: '24 Hours' },
      { label: 'A/B Test Variants', value: '2–3 / Video' },
      { label: 'Mobile Legibility Check', value: '100%' },
      { label: 'Formats Delivered', value: 'PNG + PSD' },
    ],
    offerings: [
      {
        index: '01',
        title: 'YouTube Episode Thumbnails + A/B Variants',
        turnaround: '24 Hours',
        description:
          'Two distinct visual angles per upload so you can run native YouTube Test & Compare right at publish time.',
        deliverables: [
          'Subject relighting & color separation',
          'Zero-clutter bold typographic hook',
          'Desktop, TV & mobile feed preview check',
        ],
      },
      {
        index: '02',
        title: '3D & Product Showcase Thumbnails',
        turnaround: '24–48 Hours',
        description:
          'Custom 3D geometric props, app UI mockups, and studio rim lighting composited for tech reviews and SaaS explainers.',
        deliverables: [
          'Custom Blender / WebGL prop renders',
          'Sharp device screen compositing',
          'Layered source files on request',
        ],
      },
      {
        index: '03',
        title: 'Channel Visual Identity & Banner Kit',
        turnaround: '5 Days',
        description:
          'Unified typography, recurring color palette, and channel header graphics so subscribers recognize your content instantly.',
        deliverables: [
          'Signature thumbnail grid system',
          'YouTube banner & watermark pack',
          'Reusable title formula playbook',
        ],
      },
    ],
    processNote:
      'Every thumbnail is tested at 160px mobile width before delivery so the focal subject and hook stay effortless to read in a busy feed.',
  },
  'seo-growth': {
    id: 'seo-growth',
    kicker: 'RLV NEXUS GROWTH · TECHNICAL & CONTENT SEO',
    title: 'Search architecture built to compound organic traffic.',
    subtitle:
      'Pretty websites mean little if customers cannot find them. We pair clean semantic HTML, Core Web Vitals speed, and structured keyword architecture to win long-term search intent.',
    themeId: 'emerald-sage',
    highlights: [
      { label: 'Lighthouse Performance', value: '95–100' },
      { label: 'Schema & OpenGraph', value: 'Full JSON-LD' },
      { label: 'Audit Turnaround', value: '5 Days' },
      { label: 'Reporting Cadence', value: 'Bi-Weekly' },
    ],
    offerings: [
      {
        index: '01',
        title: 'Technical SEO & Core Web Vitals Overhaul',
        turnaround: '1–2 Weeks',
        description:
          'Fix crawl bottlenecks, duplicate canonicals, slow LCP bundles, broken redirects, and missing Schema.org structured data.',
        deliverables: [
          'Complete Search Console & crawl repair',
          'JSON-LD Schema (Org, FAQ, Product)',
          'Sub-second asset & bundle optimization',
        ],
      },
      {
        index: '02',
        title: 'Programmatic Landing Pages & Topic Clusters',
        turnaround: '3–4 Weeks',
        description:
          'High-intent comparison pages, service hubs, and localized landing architecture built to capture bottom-of-funnel buyers.',
        deliverables: [
          'Buyer-intent keyword architecture',
          'Internal linking & silo blueprint',
          'Conversion-ready page templates',
        ],
      },
      {
        index: '03',
        title: 'App Store Optimization (ASO) & Launch SEO',
        turnaround: '2 Weeks',
        description:
          'Align web search visibility with Apple App Store and Google Play keyword indexing for mobile-first startups.',
        deliverables: [
          'App title, subtitle & keyword matrix',
          'Store screenshot & copy conversion kit',
          'Press & backlink foundation checklist',
        ],
      },
    ],
    processNote:
      'We implement technical SEO directly inside your React, Next.js, or web codebase—not just inside a static PDF audit.',
  },
  'app-maker': {
    id: 'app-maker',
    kicker: 'RLV NEXUS ENGINEERING · APP & WEB MAKER',
    title: 'Full-stack mobile apps, 3D websites & custom SaaS.',
    subtitle:
      'Dedicated product engineering for founders and businesses needing production iOS/Android applications, WebGL websites, or custom internal platforms.',
    themeId: 'cobalt-mineral',
    highlights: [
      { label: 'Apps & Sites Shipped', value: '48+' },
      { label: 'MVP Launch Window', value: '4–8 Weeks' },
      { label: 'Code & IP Ownership', value: '100% Yours' },
      { label: 'Post-Launch Warranty', value: '30 Days' },
    ],
    offerings: [
      {
        index: '01',
        title: 'Cross-Platform Mobile Apps (iOS & Android)',
        turnaround: '6–10 Weeks',
        description:
          'Fast React Native and native-bridged mobile apps with UPI/Stripe payments, push alerts, and offline-ready sync.',
        deliverables: [
          'Figma mobile system + interactive prototype',
          'Production iOS & Android builds',
          'App Store & Play Store submission support',
        ],
      },
      {
        index: '02',
        title: 'Interactive 3D & Brand Websites',
        turnaround: '2–4 Weeks',
        description:
          'Bespoke Three.js WebGL experiences and editorial marketing websites designed to stand apart from generic templates.',
        deliverables: [
          'Custom 3D scenes & scroll choreography',
          'Responsive UI + full SEO metadata',
          'Analytics & lead-capture integration',
        ],
      },
      {
        index: '03',
        title: 'SaaS Dashboards & Custom Business Builders',
        turnaround: '4–8 Weeks',
        description:
          'Multi-tenant client portals, admin panels, automated billing, and internal workflow tools engineered cleanly in TypeScript.',
        deliverables: [
          'Role-based auth & database architecture',
          'Real-time data tables & Recharts views',
          'Cloud deployment & team documentation',
        ],
      },
    ],
    processNote:
      'Every milestone includes live staging URLs every Friday and full repository handover upon launch.',
  },
};
