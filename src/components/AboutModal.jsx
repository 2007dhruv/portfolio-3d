import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  BarChart3,
  BrainCircuit,
  CalendarClock,
  CheckCircle2,
  Code2,
  Database,
  Layers,
  Rocket,
  Sparkles,
  Terminal,
  X,
} from 'lucide-react';
import { SITE_CONFIG } from '../data/projects';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'stack', label: 'Tech Stack' },
  { id: 'sprint', label: '60-Day Sprint' },
  { id: 'profiles', label: 'Profiles' },
];

const SKILL_GROUPS = [
  {
    title: 'Computer Vision & ML',
    items: [
      { name: 'Python', level: 'Primary' },
      { name: 'YOLOv8 & ByteTrack', level: 'Tracking' },
      { name: 'Keras & PyTorch', level: 'Deep Learning' },
      { name: 'EasyOCR & OpenCV', level: 'ANPR' },
    ],
  },
  {
    title: 'Data Science & NLP',
    items: [
      { name: 'Pandas & NumPy', level: 'Daily' },
      { name: 'Scikit-learn & LGBM', level: 'Tabular' },
      { name: 'Groq LPU & RAG', level: 'AI / LLM' },
    ],
  },
  {
    title: 'Full-Stack & 3D Web',
    items: [
      { name: 'React / Next.js', level: 'Frontend' },
      { name: 'Three.js / WebGL', level: '3D UI' },
      { name: 'SQL / Turso / MySQL', level: 'Databases' },
      { name: 'Streamlit & Vercel', level: 'Deploy' },
    ],
  },
];

const SPRINT_PHASES = [
  {
    phase: 'Phase 1 • Shipped on GitHub',
    status: 'Live Repos',
    title: 'Computer Vision & Spatial AI',
    projects: [
      'AI Vehicle Counter (YOLOv8 + ByteTrack)',
      'ANPR Plate Detection (YOLOv8 + EasyOCR)',
      "pastIQ (Three.js + Groq LPU • IIT-Gn)",
    ],
    done: true,
  },
  {
    phase: 'Phase 2 • Shipped SaaS',
    status: 'Live on Vercel',
    title: 'Cloud ERP, WebGL & Full-Stack',
    projects: [
      'DG Billing ERP (React 19 + Turso libSQL)',
      'Payal Catering (Next.js 15 + MySQL)',
      '3D Ocean Portfolio (Three.js + GLSL)',
    ],
    done: true,
  },
  {
    phase: 'Phase 3 • Next 60 Days',
    status: 'In Progress',
    title: 'LLM RAG & Time-Series ML',
    projects: [
      'DocuMind RAG (FAISS + Citations)',
      'ForecastGrid (LightGBM + Prophet)',
    ],
    done: false,
  },
];

function PlatformBadge({ platform }) {
  switch (platform) {
    case 'github':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
        </svg>
      );
    case 'linkedin':
      return <span className="text-xs font-bold tracking-tight">in</span>;
    case 'kaggle':
      return <span className="text-xs font-extrabold">K</span>;
    case 'leetcode':
      return <Code2 className="h-4 w-4" />;
    default:
      return <Terminal className="h-4 w-4" />;
  }
}

export default function AboutModal({
  open,
  onClose,
  onOpenContact,
  themeMode = 'night',
}) {
  const [activeTab, setActiveTab] = useState('overview');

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
  const isDay = themeMode === 'day';

  const glassContainerClass = isDay
    ? 'border-white/35 bg-slate-950/55 shadow-2xl shadow-sky-950/35'
    : 'border-white/15 bg-[#061229]/68 shadow-2xl shadow-black/60';

  const cardSurfaceClass = isDay
    ? 'border-white/20 bg-white/[0.08]'
    : 'border-white/10 bg-white/[0.04]';

  return (
    <div className="fixed inset-0 z-30 pointer-events-auto" onClick={onClose}>
      {/* Frosted Glass Side Drawer (Desktop) / Bottom Sheet (Mobile) */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="About Dhruv Gohel"
        onClick={(e) => e.stopPropagation()}
        className={`animate-drawer-in fixed inset-x-3 bottom-3 flex max-h-[52dvh] flex-col overflow-hidden rounded-3xl border backdrop-blur-2xl md:inset-x-auto md:top-20 md:right-8 md:bottom-8 md:max-h-none md:w-[min(490px,46vw)] ${glassContainerClass}`}
      >
        {/* Mobile grab indicator */}
        <div className="flex justify-center pt-2 md:hidden">
          <span className="h-1 w-10 rounded-full bg-white/30" />
        </div>

        {/* Drawer Header */}
        <div className="flex items-start justify-between gap-3 px-4 pt-3 pb-2.5 sm:px-6 sm:pt-6 sm:pb-3">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-0.5 text-[10px] font-medium text-emerald-200">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              <span>{availability}</span>
            </div>

            <h2 className="mt-2 text-xl font-medium tracking-tight text-white sm:mt-2.5 sm:text-3xl">
              Dhruv{' '}
              <span className="font-serif-display text-[1.12em] font-normal italic text-sky-200">
                Gohel
              </span>
              <span className="ml-2 text-xs font-normal text-white/45 sm:text-sm">
                ({brand.replace('.', '')})
              </span>
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close about panel"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white/80 transition hover:bg-white/20 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Sleek Tab Switcher (fits cleanly on 1 row on mobile with zero native scrollbar) */}
        <div className="no-scrollbar flex shrink-0 items-center gap-1 overflow-x-auto border-b border-white/10 px-4 pb-2.5 sm:gap-1.5 sm:px-6 sm:pb-3">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium transition sm:px-3 sm:py-1.5 sm:text-xs ${
                  active
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'border border-white/12 bg-white/[0.04] text-white/75 hover:bg-white/12 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Tab Content */}
        <div className="modal-scroll flex-1 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">
          {activeTab === 'overview' && (
            <div className="space-y-4">
              <p className="text-sm leading-relaxed text-white/85">
                {about.bio}
              </p>

              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { icon: Database, label: 'EDA & Features', sub: 'SQL, Pandas, Cleaning' },
                  { icon: BrainCircuit, label: 'Predictive ML', sub: 'XGBoost, Scikit-learn' },
                  { icon: Sparkles, label: 'NLP & RAG', sub: 'Embeddings, Vector DB' },
                  { icon: BarChart3, label: 'Visual Insights', sub: 'Power BI, Plotly, WebGL' },
                ].map(({ icon: Icon, label, sub }) => (
                  <div
                    key={label}
                    className={`rounded-2xl border p-3 ${cardSurfaceClass}`}
                  >
                    <Icon className="h-4 w-4 text-sky-300" />
                    <div className="mt-2 text-xs font-semibold text-white">{label}</div>
                    <div className="mt-0.5 text-[11px] text-white/60">{sub}</div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-400/20 bg-sky-500/10 p-3.5">
                <div className="flex items-center gap-2.5">
                  <Rocket className="h-4 w-4 shrink-0 text-sky-300" />
                  <p className="text-xs text-white/85">
                    Currently in a <strong className="text-white">60-Day Data Science Sprint</strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('sprint')}
                  className="text-xs font-semibold text-sky-200 transition hover:text-white"
                >
                  View roadmap →
                </button>
              </div>
            </div>
          )}

          {activeTab === 'stack' && (
            <div className="space-y-4">
              {SKILL_GROUPS.map((group) => (
                <div
                  key={group.title}
                  className={`rounded-2xl border p-3.5 ${cardSurfaceClass}`}
                >
                  <div className="flex items-center gap-2 text-[11px] font-semibold tracking-wider text-sky-300 uppercase">
                    <Layers className="h-3.5 w-3.5" />
                    <span>{group.title}</span>
                  </div>
                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    {group.items.map((item) => (
                      <div
                        key={item.name}
                        className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2"
                      >
                        <span className="text-xs font-medium text-white">
                          {item.name}
                        </span>
                        <span className="text-[10px] text-sky-200/75">
                          {item.level}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'sprint' && (
            <div className="space-y-3">
              <p className="text-xs leading-relaxed text-white/75">
                {about.roadmapNote}
              </p>

              {SPRINT_PHASES.map((step) => (
                <div
                  key={step.phase}
                  className={`rounded-2xl border p-3.5 ${cardSurfaceClass}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-sky-300">
                      {step.done ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <CalendarClock className="h-3.5 w-3.5 text-sky-300" />
                      )}
                      {step.phase}
                    </span>
                    <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] text-white/75">
                      {step.status}
                    </span>
                  </div>
                  <div className="mt-1.5 text-sm font-semibold text-white">
                    {step.title}
                  </div>
                  <ul className="mt-2 space-y-1">
                    {step.projects.map((p) => (
                      <li key={p} className="text-xs text-white/70">
                        &bull; {p}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'profiles' && (
            <div className="space-y-2.5">
              <p className="text-xs text-white/70">
                Follow my notebooks, repositories, and problem-solving profiles across platforms:
              </p>
              {socials.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className={`group flex items-center justify-between rounded-2xl border px-3.5 py-3 transition hover:border-sky-300/45 hover:bg-white/[0.12] ${cardSurfaceClass}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white">
                      <PlatformBadge platform={item.platform} />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-white">
                        {item.label}
                      </div>
                      <div className="text-[11px] text-white/60">
                        {item.handle}
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-white/45 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-sky-200" />
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        <div className="flex items-center justify-between border-t border-white/10 px-5 py-3 sm:px-6">
          <span className="text-[11px] text-white/55">
            {fullName} &bull; Data Science
          </span>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenContact();
            }}
            className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-sky-100"
          >
            Let&apos;s talk
          </button>
        </div>
      </aside>
    </div>
  );
}
