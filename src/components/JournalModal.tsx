import { useEffect } from 'react';
import { X } from 'lucide-react';
import { FieldNote } from '../data/studioData';

interface JournalModalProps {
  note: FieldNote | null;
  onClose: () => void;
}

export function JournalModal({ note, onClose }: JournalModalProps) {
  useEffect(() => {
    if (!note) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [note, onClose]);

  if (!note) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="journal-modal-title"
      onClick={onClose}
    >
      <article
        className="relative w-full max-w-2xl bg-[#FFFFFF] border border-[#E2E2DC] rounded-xl p-6 sm:p-10 shadow-xl my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#E2E2DC]">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#52525B]">
            <span>{note.topic}</span>
            <span aria-hidden="true">·</span>
            <span>{note.date}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{note.readTime}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close field note"
            className="inline-flex items-center justify-center w-10 h-10 -mt-2 -mr-2 rounded-lg text-[#3F3F46] hover:text-[#18181B] hover:bg-[#F1F1ED] transition-colors duration-150 shrink-0"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        <h3
          id="journal-modal-title"
          className="mt-6 font-serif text-2xl sm:text-3xl font-medium tracking-tight text-[#18181B]"
        >
          {note.title}
        </h3>

        <p className="mt-4 text-base font-medium leading-relaxed text-[#3F3F46]">
          {note.excerpt}
        </p>

        <div className="mt-6 space-y-4 text-[15px] leading-[1.7] text-[#27272A] max-w-[65ch]">
          {note.paragraphs.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>

        <div className="mt-8 pt-5 border-t border-[#E2E2DC] flex items-center justify-between text-xs text-[#71717A]">
          <span>Written at the bindery bench · Portland, Oregon</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-[#18181B] border border-[#D4D4CE] hover:bg-[#F7F7F5] rounded-lg transition-colors duration-150"
          >
            Close Note
          </button>
        </div>
      </article>
    </div>
  );
}
