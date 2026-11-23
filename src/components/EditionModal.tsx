import { useEffect } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { StudioEdition } from '../data/studioData';
import { StudioImage } from './StudioImage';

interface EditionModalProps {
  edition: StudioEdition | null;
  onClose: () => void;
  onSelectPrevious: () => void;
  onSelectNext: () => void;
  onRequestSimilar: (editionTitle: string) => void;
}

export function EditionModal({
  edition,
  onClose,
  onSelectPrevious,
  onSelectNext,
  onRequestSimilar,
}: EditionModalProps) {
  useEffect(() => {
    if (!edition) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowLeft') {
        onSelectPrevious();
      } else if (event.key === 'ArrowRight') {
        onSelectNext();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [edition, onClose, onSelectPrevious, onSelectNext]);

  if (!edition) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edition-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-[#FFFFFF] border border-[#E2E2DC] rounded-xl overflow-hidden shadow-xl my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E2DC]">
          <div className="flex items-center gap-2 text-xs text-[#52525B] font-mono tabular-nums">
            <span>{edition.category}</span>
            <span aria-hidden="true">·</span>
            <span>{edition.year}</span>
            <span aria-hidden="true">·</span>
            <span>{edition.editionRun}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close edition details"
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#3F3F46] hover:text-[#18181B] hover:bg-[#F1F1ED] transition-colors duration-150"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 bg-[#EFEFEA] aspect-[4/3] lg:aspect-auto">
            <StudioImage
              src={edition.image}
              alt={edition.imageAlt}
              title={edition.title}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <h3
                id="edition-modal-title"
                className="font-serif text-2xl font-medium tracking-tight text-[#18181B]"
              >
                {edition.title}
              </h3>
              <p className="mt-1.5 text-sm text-[#52525B]">{edition.subtitle}</p>

              <p className="mt-5 text-sm leading-relaxed text-[#27272A]">
                {edition.summary}
              </p>

              <p className="mt-3 text-sm leading-relaxed text-[#52525B]">
                {edition.craftNotes}
              </p>

              <dl className="mt-6 pt-5 border-t border-[#E2E2DC] space-y-3 text-xs">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#71717A] shrink-0">Client</dt>
                  <dd className="text-[#18181B] text-right font-medium">{edition.client}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#71717A] shrink-0">Paper stock</dt>
                  <dd className="text-[#18181B] text-right">{edition.paperStock}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#71717A] shrink-0">Binding / Press</dt>
                  <dd className="text-[#18181B] text-right">{edition.bindingMethod}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#71717A] shrink-0">Dimensions</dt>
                  <dd className="text-[#18181B] text-right font-mono tabular-nums">
                    {edition.dimensions}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="pt-4 border-t border-[#E2E2DC] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onSelectPrevious}
                  aria-label="Previous edition"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E2E2DC] text-[#27272A] hover:bg-[#F7F7F5] transition-colors duration-150"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onSelectNext}
                  aria-label="Next edition"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E2E2DC] text-[#27272A] hover:bg-[#F7F7F5] transition-colors duration-150"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onRequestSimilar(edition.title)}
                className="px-4 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                Inquire About Similar Work
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
