import { useEffect } from 'react';
import { ArrowUpRight, Check, X } from 'lucide-react';
import { NexusProject } from '../data/rlvData';
import { ProjectMilestones } from './ProjectMilestones';

interface ProjectModalProps {
  project: NexusProject | null;
  onClose: () => void;
  onStartSimilar: (projectTitle: string) => void;
}

export function ProjectModal({ project, onClose, onStartSimilar }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#151329] border border-white/15 rounded-2xl p-6 sm:p-8 shadow-2xl text-white my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-white/60">
              <span>{project.category}</span>
              <span aria-hidden="true">·</span>
              <span>{project.timeline}</span>
              <span aria-hidden="true">·</span>
              <span>{project.stack}</span>
            </div>
            <h3 id="project-modal-title" className="mt-2 text-2xl font-bold tracking-tight">
              {project.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg text-white/75 hover:text-white hover:bg-white/10 transition-colors duration-150 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {project.image && (
          <div className="mt-5 overflow-hidden rounded-xl border border-white/10 bg-[#100E22]">
            <img
              src={project.image}
              alt={project.imageAlt}
              referrerPolicy="no-referrer"
              className="w-full h-44 sm:h-48 object-cover"
            />
          </div>
        )}

        <p className="mt-5 text-sm sm:text-[15px] leading-relaxed text-white/85">
          {project.summary}
        </p>

        <div className="mt-5 p-4 rounded-xl bg-white/5 border border-white/10">
          <div className="text-[11px] font-mono uppercase tracking-wider text-white/55">
            Measured Outcome
          </div>
          <p className="mt-1 text-sm font-medium text-white">{project.outcome}</p>
        </div>

        <div className="mt-6">
          <div className="text-xs font-medium text-white/60 mb-2.5">Key Deliverables</div>
          <ul className="space-y-2 text-sm text-white/85">
            {project.deliverables.map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#9C9EF2] shrink-0" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <ProjectMilestones
          projectTimeline={project.timeline}
          totalWeeks={project.totalWeeks}
          milestones={project.milestones}
        />

        <div className="mt-8 pt-4 border-t border-white/10 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-white/75 hover:text-white border border-white/15 rounded-lg transition-colors duration-150"
          >
            Close
          </button>

          <button
            type="button"
            onClick={() => onStartSimilar(project.title)}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-[#151329] bg-white hover:bg-white/90 rounded-full transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <span>Build Something Similar</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
