import { useEffect } from 'react';
import { X } from 'lucide-react';

export type LegalDocType = 'terms' | 'privacy' | null;

interface LegalModalProps {
  docType: LegalDocType;
  onClose: () => void;
}

const LEGAL_CONTENT: Record<
  Exclude<LegalDocType, null>,
  {
    title: string;
    updated: string;
    sections: { heading: string; body: string }[];
  }
> = {
  terms: {
    title: 'Terms of Service',
    updated: 'Effective November 2026',
    sections: [
      {
        heading: '1. Project Engagements & Milestones',
        body: 'All mobile app, 3D website, and startup MVP builds by RLV Nexus operate under an agreed written scope and fixed milestone schedule. Deliverables are reviewed and approved at each weekly sprint checkpoint.',
      },
      {
        heading: '2. Intellectual Property & Code Ownership',
        body: 'Upon settlement of final milestone invoices, clients receive full ownership of custom source code, Figma design files, and bespoke Three.js assets created specifically for their project.',
      },
      {
        heading: '3. Post-Launch Support Window',
        body: 'Each completed build includes a 30-day warranty period covering bug fixes and production stability issues within the original agreed specification.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    updated: 'Effective November 2026',
    sections: [
      {
        heading: '1. Information You Share',
        body: 'When you submit a project brief or write to rlvnexus.india@gmail.com, we collect only the name, email address, timeline, and project notes you voluntarily provide so our team can respond to your inquiry.',
      },
      {
        heading: '2. Confidentiality & Non-Disclosure',
        body: 'Startup ideas, pitch materials, and technical specifications shared during discovery calls or via our brief form are kept strictly confidential and are never shared with third parties.',
      },
      {
        heading: '3. Contact & Data Removal',
        body: 'You may request updates or deletion of your inquiry details at any time by emailing rlvnexus.india@gmail.com.',
      },
    ],
  },
};

export function LegalModal({ docType, onClose }: LegalModalProps) {
  useEffect(() => {
    if (!docType) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [docType, onClose]);

  if (!docType) return null;
  const doc = LEGAL_CONTENT[docType];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-[#151329] border border-white/15 rounded-2xl p-6 sm:p-8 shadow-2xl text-white my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-white/55">
              RLV Nexus · {doc.updated}
            </p>
            <h3 id="legal-modal-title" className="mt-1.5 text-2xl font-bold tracking-tight">
              {doc.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${doc.title}`}
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg text-white/75 hover:text-white hover:bg-white/10 transition-colors duration-150 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-6 space-y-5">
          {doc.sections.map((section) => (
            <div key={section.heading}>
              <h4 className="text-sm font-semibold text-white">{section.heading}</h4>
              <p className="mt-1.5 text-sm leading-relaxed text-white/75">{section.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-white/60">
          <span>Questions? rlvnexus.india@gmail.com</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-white border border-white/15 hover:bg-white/10 rounded-lg transition-colors duration-150"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
