import { getProjectDataUrl } from '../utils/cardArtwork';
import { PROJECTS, SITE_CONFIG } from '../data/projects';

export default function FallbackPortfolio({ onSelectProject }) {
  return (
    <div className="min-h-screen overflow-y-auto bg-gradient-to-b from-[#020814] via-[#071c3f] to-[#020814] px-6 pt-28 pb-24">
      <div className="mx-auto max-w-5xl">
        <div className="text-center">
          <h1 className="text-4xl font-medium tracking-tight text-white sm:text-5xl">
            I&apos;m{' '}
            <span className="font-serif-display text-[1.15em] italic text-sky-200">
              {SITE_CONFIG.heroName}
            </span>
          </h1>
          <p className="mt-1 text-2xl font-medium text-white/90 sm:text-3xl">
            {SITE_CONFIG.heroRolePrefix}{' '}
            <span className="font-serif-display italic">{SITE_CONFIG.heroRoleEmphasis}</span>{' '}
            {SITE_CONFIG.heroRoleSuffix}
          </p>
          <p className="mx-auto mt-4 max-w-xl text-sm text-white/70">
            {SITE_CONFIG.leftBio}
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PROJECTS.map((project) => (
            <button
              key={project.id}
              type="button"
              onClick={() => onSelectProject(project)}
              className="group overflow-hidden rounded-2xl border border-white/12 bg-white/[0.04] text-left transition hover:border-sky-400/50 hover:bg-white/[0.08]"
            >
              <img
                src={getProjectDataUrl(project, 'hero')}
                alt={project.title}
                className="aspect-[16/10] w-full object-cover transition duration-300 group-hover:scale-[1.03]"
              />
              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-semibold text-white">{project.title}</h3>
                  <span className="rounded-full bg-sky-400/15 px-2 py-0.5 text-[10px] text-sky-200">
                    {project.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-white/65">{project.subtitle}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
