import { useEffect, useMemo } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { getProjectDataUrl } from '../utils/cardArtwork';

export default function ProjectModal({ project, onClose, onNavigate }) {
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onNavigate(-1);
      if (e.key === 'ArrowRight') onNavigate(1);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose, onNavigate]);

  const bannerUrl = useMemo(() => {
    if (!project) return '';
    return getProjectDataUrl(project, 'hero');
  }, [project]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#020814]/75 p-4 backdrop-blur-md sm:p-8"
      onClick={onClose}
    >
      <div
        className="modal-scroll relative max-h-[88dvh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-white/12 bg-[#070f1f]/95 p-5 shadow-2xl shadow-sky-950/60 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Control Row (matches the circular top-right icons in the video) */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium tracking-wider text-sky-300/80 uppercase">
            <span>{project.category}</span>
            <span className="text-white/25">•</span>
            <span className="text-white/55">{project.year}</span>
            {project.status && (
              <span className="rounded-full border border-sky-400/25 bg-sky-400/10 px-2.5 py-0.5 text-[10px] font-semibold tracking-normal text-sky-200 normal-case">
                {project.status}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate(-1)}
              aria-label="Previous project"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/75 transition hover:border-white/35 hover:bg-white/15 hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate(1)}
              aria-label="Next project"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/75 transition hover:border-white/35 hover:bg-white/15 hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:border-white/40 hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Hero Showcase Banner */}
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-black/40">
          <img
            src={bannerUrl}
            alt={project.title}
            className="aspect-[16/10] w-full object-cover"
          />
        </div>

        {/* Content Grid */}
        <div className="mt-7 grid gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {project.title}
            </h2>
            <p className="mt-1.5 text-sm font-medium text-white/55">
              {project.subtitle}
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              {project.deliverables.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/75"
                >
                  {item}
                </span>
              ))}
            </div>

            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-slate-950 transition hover:bg-sky-100"
              >
                Visit Case Study
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
          </div>

          <div className="md:col-span-7">
            <p className="text-sm leading-relaxed text-white/80 sm:text-base">
              {project.description}
            </p>

            <div className="mt-6 grid grid-cols-1 gap-3 border-t border-white/10 pt-5 sm:grid-cols-3">
              {project.stats.map((stat) => (
                <div
                  key={stat.label}
                  className="min-w-0 rounded-xl border border-white/8 bg-white/[0.03] p-3"
                >
                  <div className="break-words text-base font-semibold text-white sm:text-lg">
                    {stat.value}
                  </div>
                  <div className="mt-0.5 text-[11px] tracking-wide text-white/50 uppercase">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
