import { CAREER_ROLES, SERVICE_PAGES, SubPageId } from '../data/pagesData';

export type SeoPageId = 'home' | SubPageId;

interface PageSeoMeta {
  title: string;
  description: string;
  keywords: string;
  image: string;
  imageAlt: string;
  breadcrumbName: string;
}

export const PAGE_SEO_CONFIG: Record<SeoPageId, PageSeoMeta> = {
  home: {
    title: 'RLV Nexus – App, 3D Web & Startup Creator Studio',
    description:
      'RLV Nexus builds custom mobile apps, 3D websites, and 0-to-1 startups. Founded by Love Vaidya—launch your product with fixed milestones.',
    keywords:
      'RLV, RLV Nexus, RLV Studio, Love Vaidya, Mobile App Maker, 3D Websites, Startup MVP Launch, SaaS Builders',
    image: '/src/assets/images/studio_startup_launch_1795409574169.jpg',
    imageAlt: 'RLV Nexus 3D studio showcase featuring mobile app, web platform, and startup launch desk',
    breadcrumbName: 'Home',
  },
  'app-maker': {
    title: 'RLV Nexus App Maker – iOS, Android & 3D Web Studio',
    description:
      'Build fast iOS and Android apps, interactive Three.js 3D websites, and custom SaaS dashboards with RLV Nexus and Love Vaidya.',
    keywords:
      'RLV Nexus App Maker, RLV Mobile App Studio, React Native India, 3D Website Developer, SaaS Builder',
    image: '/src/assets/images/studio_mobile_app_1795409573546.jpg',
    imageAlt: 'RLV Nexus mobile shopping and digital wallet app build showcase',
    breadcrumbName: 'App & Web Maker Studio',
  },
  'video-editing': {
    title: 'RLV Nexus Video Editing – Reels & Launch Films',
    description:
      'High-retention YouTube storytelling, SaaS launch trailers, and vertical reels cut in 48–72 hours by RLV Nexus Media Studio.',
    keywords:
      'RLV Nexus Video Editing, RLV Media Studio, SaaS Launch Video, YouTube Editor India, Founder Reels',
    image: '/src/assets/images/studio_3d_website_1795409573636.jpg',
    imageAlt: 'RLV Nexus interactive studio media workstation',
    breadcrumbName: 'Video Editing Studio',
  },
  'thumbnail-design': {
    title: 'RLV Nexus Thumbnail Lab – High-CTR YouTube Design',
    description:
      'Clean, high-contrast YouTube thumbnails and 3D product visuals with A/B test variants delivered in 24 hours by RLV Nexus.',
    keywords:
      'RLV Nexus Thumbnails, RLV Thumbnail Design, High CTR YouTube Thumbnails, 3D Product Thumbnails',
    image: '/src/assets/images/studio_3d_website_1795409573636.jpg',
    imageAlt: 'RLV Nexus visual design and 3D thumbnail showcase',
    breadcrumbName: 'Thumbnail Design Lab',
  },
  'seo-growth': {
    title: 'RLV Nexus SEO & Growth – Technical & Organic Search',
    description:
      'Win long-term search rankings with Schema.org JSON-LD, Core Web Vitals speed, and programmatic landing pages built by RLV Nexus.',
    keywords:
      'RLV Nexus SEO, RLV Growth Studio, Technical SEO India, Schema JSON-LD, Core Web Vitals Optimization',
    image: '/src/assets/images/studio_custom_builder_1795409573206.jpg',
    imageAlt: 'RLV Nexus growth metrics and digital workflow dashboard',
    breadcrumbName: 'SEO & Organic Growth',
  },
  careers: {
    title: 'Careers at RLV Nexus – Remote Tech & Creative Roles',
    description:
      'Join RLV Nexus led by Love Vaidya. Explore open remote roles in React Three.js, React Native mobile apps, video editing, and SEO.',
    keywords:
      'RLV Nexus Careers, RLV Jobs India, Three.js Developer Remote, React Native Jobs, Video Editor Remote',
    image: '/src/assets/images/founder_love_vaidya_1795411542027.jpg',
    imageAlt: 'Love Vaidya, Founder of RLV Nexus, inside the engineering studio',
    breadcrumbName: 'Careers & Open Roles',
  },
};

function upsertMetaTag(
  selectorAttr: 'name' | 'property',
  attrValue: string,
  content: string,
) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${selectorAttr}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(selectorAttr, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLinkTag(rel: string, href: string) {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function buildPageJsonLd(pageId: SeoPageId, canonicalUrl: string, ogImageUrl: string, originUrl: string) {
  const meta = PAGE_SEO_CONFIG[pageId];
  const baseBreadcrumb = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'RLV Nexus',
      item: originUrl,
    },
  ];

  if (pageId !== 'home') {
    baseBreadcrumb.push({
      '@type': 'ListItem',
      position: 2,
      name: meta.breadcrumbName,
      item: canonicalUrl,
    });
  }

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: meta.title,
      description: meta.description,
      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: ogImageUrl,
      },
      isPartOf: {
        '@type': 'WebSite',
        name: 'RLV Nexus',
        url: originUrl,
      },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: baseBreadcrumb,
    },
  ];

  if (pageId === 'careers') {
    graph.push({
      '@type': 'ItemList',
      name: 'Open Positions at RLV Nexus',
      itemListElement: CAREER_ROLES.map((role, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'JobPosting',
          title: role.title,
          description: `${role.summary} Requirements: ${role.requirements.join('; ')}`,
          employmentType: role.type,
          jobLocationType: 'TELECOMMUTE',
          hiringOrganization: {
            '@type': 'Organization',
            name: 'RLV Nexus',
            sameAs: originUrl,
          },
        },
      })),
    });
  } else if (pageId !== 'home') {
    const spec = SERVICE_PAGES[pageId];
    graph.push({
      '@type': 'Service',
      name: `${meta.breadcrumbName} — RLV Nexus`,
      serviceType: spec.title,
      description: spec.subtitle,
      provider: {
        '@type': 'Organization',
        name: 'RLV Nexus',
        email: 'rlvnexus.india@gmail.com',
        founder: {
          '@type': 'Person',
          name: 'Love Vaidya',
        },
      },
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: spec.title,
        itemListElement: spec.offerings.map((offering) => ({
          '@type': 'Offer',
          name: offering.title,
          description: offering.description,
        })),
      },
    });
  } else {
    graph.push({
      '@type': 'Person',
      name: 'Love Vaidya',
      jobTitle: 'Founder & Principal Product Architect',
      worksFor: {
        '@type': 'Organization',
        name: 'RLV Nexus',
      },
      email: 'rlvnexus.india@gmail.com',
      url: `${originUrl}#founder`,
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export function applyPageSeo(pageId: SeoPageId) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const meta = PAGE_SEO_CONFIG[pageId];
  const origin = window.location.origin;
  const basePath = `${origin}${window.location.pathname}`;
  const canonicalUrl = pageId === 'home' ? basePath : `${basePath}?page=${pageId}`;
  const ogImageUrl = meta.image.startsWith('http') ? meta.image : `${origin}${meta.image}`;

  document.title = meta.title;

  upsertMetaTag('name', 'description', meta.description);
  upsertMetaTag('name', 'keywords', meta.keywords);
  upsertLinkTag('canonical', canonicalUrl);

  upsertMetaTag('property', 'og:title', meta.title);
  upsertMetaTag('property', 'og:description', meta.description);
  upsertMetaTag('property', 'og:url', canonicalUrl);
  upsertMetaTag('property', 'og:image', ogImageUrl);
  upsertMetaTag('property', 'og:image:alt', meta.imageAlt);

  upsertMetaTag('name', 'twitter:title', meta.title);
  upsertMetaTag('name', 'twitter:description', meta.description);
  upsertMetaTag('name', 'twitter:image', ogImageUrl);
  upsertMetaTag('name', 'twitter:image:alt', meta.imageAlt);

  let scriptEl = document.head.querySelector<HTMLScriptElement>('#rlv-schema-page');
  if (!scriptEl) {
    scriptEl = document.createElement('script');
    scriptEl.type = 'application/ld+json';
    scriptEl.id = 'rlv-schema-page';
    document.head.appendChild(scriptEl);
  }
  scriptEl.textContent = JSON.stringify(buildPageJsonLd(pageId, canonicalUrl, ogImageUrl, basePath));
}
