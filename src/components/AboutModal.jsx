import { useEffect } from 'react';
import { ArrowUpRight, Code2, Cpu, Rocket, Sparkles, X } from 'lucide-react';
import { SITE_CONFIG } from '../data/projects';

export default function AboutModal({ open, onClose, onOpenContact }) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const { fullName, brand, about, socials, availability } = SITE_CONFIG;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#020814]/80 p-4 backdrop-blur-md sm:p-8"
      onClick={onClose}
    >
      <div
        className="modal-scroll relative max-h-[88dvh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-white/12 bg-[#071022]/95 p-5 shadow-2xl shadow-sky-950/60 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/25 bg-sky-400/10 px-3 py-1 text-[11px] font-medium text-sky-200">
              <Sparkles className="h-3 w-3 text-sky-300" />
              <span>
                {fullName} ({brand.replace('.', '')})
              </span>
            </div>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              {about.headline}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close about modal"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/75 transition hover:bg-white/15 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-white/80 sm:text-base">
          {about.bio}
        </p>

        {/* Focus Areas + 60-Day Sprint */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-sky-300 uppercase">
              <Cpu className="h-3.5 w-3.5" />
              <span>Focus Areas</span>
            </div>
            <ul className="mt-3 space-y-2 text-xs text-white/75 sm:text-sm">
              {about.focusAreas.map((area) => (
                <li key={area} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                  <span>{area}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-sky-400/20 bg-sky-500/[0.06] p-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-sky-300 uppercase">
                <Rocket className="h-3.5 w-3.5" />
                <span>60-Day Build Sprint</span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-white/80 sm:text-sm">
                {about.roadmapNote}
              </p>
            </div>
            <div className="mt-4 border-t border-white/10 pt-3 text-[11px] font-medium text-emerald-300">
              {availability}
            </div>
          </div>
        </div>

        {/* Core Tech Stack */}
        <div className="mt-6">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-white/55 uppercase">
            <Code2 className="h-3.5 w-3.5 text-sky-300" />
            <span>Data Science &amp; Engineering Stack</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {about.skills.map((skill) => (
              <span
                key={skill}
                className="rounded-full border border-white/12 bg-white/[0.05] px-3 py-1 text-xs font-medium text-white/85"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* Coding Platforms & Social Profiles */}
        <div className="mt-7 border-t border-white/10 pt-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold tracking-wider text-white/55 uppercase">
              Coding Platforms &amp; Profiles
            </h3>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenContact();
              }}
              className="text-xs font-medium text-sky-300 transition hover:text-sky-200"
            >
              Get in touch →
            </button>
          </div>

          <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
            {socials.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 transition hover:border-sky-400/40 hover:bg-white/[0.08]"
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white">
                    {item.label}
                  </div>
                  <div className="truncate text-[11px] text-white/50">
                    {item.handle}
                  </div>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-white/40 transition group-hover:text-sky-300" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
