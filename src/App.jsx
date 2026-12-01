import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Moon,
  MousePointerClick,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import PortfolioCanvas from './components/PortfolioCanvas';
import FallbackPortfolio from './components/FallbackPortfolio';
import Preloader from './components/Preloader';
import { PROJECTS, SITE_CONFIG } from './data/projects';
import { ambientAudio } from './utils/ambientAudio';

const ProjectModal = lazy(() => import('./components/ProjectModal'));
const ContactModal = lazy(() => import('./components/ContactModal'));
const AboutModal = lazy(() => import('./components/AboutModal'));

export default function App() {
  const targetScrollRef = useRef(0);
  const galleryRotationRef = useRef(0);
  const charBubbleRef = useRef(null);
  const greetTimerRef = useRef(null);

  const [scrollProgress, setScrollProgress] = useState(0);
  const [hoveredInfo, setHoveredInfo] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [audioOn, setAudioOn] = useState(false);
  const [audioLoaded, setAudioLoaded] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const [themeMode, setThemeMode] = useState('night');
  const [webglDisabled, setWebglDisabled] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [greetState, setGreetState] = useState({ visible: false, count: 0 });

  useEffect(() => {
    const unsub = ambientAudio.subscribe(setAudioOn);

    // Preload ONLY first 15s chunk (~293 KB) during initial site load
    ambientAudio
      .preloadInitialChunk((p) => setAudioProgress(p))
      .finally(() => setAudioLoaded(true));

    // Unlock music on first click/tap/keypress if browser autoplay blocks pre-gesture sound
    const handleFirstGesture = (e) => {
      if (e.target && e.target.closest && e.target.closest('[data-audio-toggle]')) {
        return;
      }
      ambientAudio.unlockFromGesture();
    };
    window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
    window.addEventListener('keydown', handleFirstGesture, { passive: true });

    return () => {
      unsub();
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
  }, []);

  const GREETINGS = [
    'Hii! 👋',
    'Hii! Welcome to my 3D world ✨',
    "Hii! Let's build ML together 🚀",
  ];

  const handleWebGLUnsupported = useCallback(() => {
    setWebglDisabled(true);
    setSceneReady(true);
  }, []);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  const handlePreloaderComplete = useCallback(() => {
    setPreloaderDone(true);
    ambientAudio.tryAutoStart();
  }, []);

  const handleCharacterGreet = useCallback(() => {
    ambientAudio.playGreetChime();
    setGreetState((prev) => ({ visible: true, count: prev.count + 1 }));
    if (greetTimerRef.current) clearTimeout(greetTimerRef.current);
    greetTimerRef.current = setTimeout(() => {
      setGreetState((prev) => ({ ...prev, visible: false }));
    }, 2200);
  }, []);

  const handleCharacterScreenPos = useCallback((pos) => {
    const el = charBubbleRef.current;
    if (!el || !pos.visible) return;
    el.style.left = `${pos.x}px`;
    el.style.top = `${pos.y}px`;
  }, []);

  const handleScrollChange = useCallback((val) => {
    setScrollProgress((prev) => (Math.abs(prev - val) > 0.008 ? val : prev));
  }, []);

  const handleHoverProject = useCallback((info) => {
    setHoveredInfo(info);
  }, []);

  const handleSelectProject = useCallback((project) => {
    setSelectedProject(project);
  }, []);

  const handleNavigateModal = useCallback(
    (dir) => {
      if (!selectedProject) return;
      const idx = PROJECTS.findIndex((p) => p.id === selectedProject.id);
      const nextIdx = (idx + dir + PROJECTS.length) % PROJECTS.length;
      setSelectedProject(PROJECTS[nextIdx]);
    },
    [selectedProject]
  );

  const toggleAudio = async () => {
    await ambientAudio.toggle();
  };

  const stepIntoWork = () => {
    targetScrollRef.current = 1;
  };

  const backToOverview = () => {
    targetScrollRef.current = 0;
  };

  const rotateGallery = (dir) => {
    galleryRotationRef.current += dir * ((Math.PI * 2) / 10);
  };

  const heroOpacity = aboutOpen ? 0 : Math.max(0, 1 - scrollProgress * 2.4);
  const heroScale = 1 - scrollProgress * 0.14;
  const inGalleryMode = scrollProgress > 0.55;

  const isDay = themeMode === 'day';
  const pillSurfaceClass = isDay
    ? 'border-white/30 bg-slate-950/35 text-white shadow-sm backdrop-blur-md hover:border-white/55 hover:bg-slate-950/50'
    : 'border-white/15 bg-white/[0.06] text-white/85 backdrop-blur-md hover:border-white/35 hover:bg-white/12 hover:text-white';

  return (
    <div className="relative h-[100dvh] w-screen overflow-hidden bg-[#020814] select-none">
      {/* DG. 0-100% Intro Curtain Preloader (opens bottom-to-top) */}
      {!preloaderDone && (
        <Preloader
          isReady={sceneReady && audioLoaded}
          audioProgress={audioProgress}
          onComplete={handlePreloaderComplete}
        />
      )}

      {/* 3D WebGL Scene (or 2D fallback if device has no WebGL) */}
      {webglDisabled ? (
        <FallbackPortfolio onSelectProject={handleSelectProject} />
      ) : (
        <PortfolioCanvas
          targetScrollRef={targetScrollRef}
          galleryRotationRef={galleryRotationRef}
          onScrollChange={handleScrollChange}
          onHoverProject={handleHoverProject}
          onSelectProject={handleSelectProject}
          onCharacterGreet={handleCharacterGreet}
          onCharacterScreenPos={handleCharacterScreenPos}
          onSceneReady={handleSceneReady}
          onWebGLUnsupported={handleWebGLUnsupported}
          isModalOpen={Boolean(selectedProject) || contactOpen || aboutOpen}
          isAboutOpen={aboutOpen}
          themeMode={themeMode}
        />
      )}

      {/* Top Navigation Bar (responsive for 360px+ mobile to desktop) */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between gap-2 px-4 pt-4 pb-3 sm:px-9 sm:py-7">
        <button
          type="button"
          onClick={backToOverview}
          className="pointer-events-auto shrink-0 text-lg font-semibold tracking-tight text-white drop-shadow-[0_2px_10px_rgba(2,12,32,0.55)] transition hover:text-sky-200 sm:text-xl"
        >
          {SITE_CONFIG.brand}
        </button>

        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setThemeMode((prev) => (prev === 'night' ? 'day' : 'night'))}
            aria-label={isDay ? 'Switch to night mode' : 'Switch to day mode'}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] font-medium transition sm:px-3.5 sm:py-2 sm:text-xs ${pillSurfaceClass}`}
          >
            {isDay ? (
              <Sun className="h-3.5 w-3.5 text-amber-300" />
            ) : (
              <Moon className="h-3.5 w-3.5 text-sky-300" />
            )}
            <span className="hidden sm:inline">{isDay ? 'Day' : 'Night'}</span>
          </button>

          <button
            type="button"
            onClick={() => setAboutOpen((prev) => !prev)}
            className={`rounded-full border px-3 py-1.5 text-[11px] font-medium transition sm:px-4 sm:py-2 sm:text-xs ${
              aboutOpen
                ? 'border-white/60 bg-white text-slate-950 shadow-sm'
                : pillSurfaceClass
            }`}
          >
            About<span className="hidden sm:inline"> me</span>
          </button>

          <button
            type="button"
            onClick={() => setContactOpen(true)}
            className="rounded-full bg-[#2563eb] px-3 py-1.5 text-[11px] font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-500 sm:px-5 sm:py-2 sm:text-xs"
          >
            Let&apos;s talk
          </button>

          <button
            type="button"
            data-audio-toggle="true"
            onClick={toggleAudio}
            aria-label={audioOn ? 'Mute ambient audio' : 'Play ambient audio'}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] font-medium backdrop-blur-md transition sm:px-3.5 sm:py-2 sm:text-xs ${
              audioOn
                ? 'border-sky-400/50 bg-sky-500/30 text-white'
                : pillSurfaceClass
            }`}
          >
            {audioOn ? (
              <Volume2 className="h-3.5 w-3.5 text-sky-200" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-white/75" />
            )}
            <span className="hidden sm:inline">{audioOn ? 'On' : 'Off'}</span>
          </button>
        </div>
      </header>

      {/* Center Hero Title inside the Ring */}
      <div
        className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center px-4"
        style={{
          opacity: heroOpacity,
          transform: `scale(${heroScale})`,
        }}
      >
        <div className="max-w-[215px] text-center drop-shadow-[0_4px_24px_rgba(2,12,35,0.65)] sm:max-w-none">
          <h1 className="text-[1.75rem] leading-[1.08] font-medium tracking-tight text-white sm:text-5xl md:text-[3.4rem]">
            I&apos;m{' '}
            <span className="font-serif-display text-[1.15em] font-normal italic text-sky-100">
              {SITE_CONFIG.heroName}
            </span>
          </h1>
          <p className="mt-1 text-[1.45rem] leading-[1.12] font-medium tracking-tight text-white/95 sm:text-4xl md:text-[3rem]">
            {SITE_CONFIG.heroRolePrefix}{' '}
            <span className="font-serif-display text-[1.12em] italic text-white">
              {SITE_CONFIG.heroRoleEmphasis}
            </span>{' '}
            {SITE_CONFIG.heroRoleSuffix}
          </p>
          <p className="mt-2 text-[11px] font-medium tracking-wide text-sky-200/80 lg:hidden">
            Data Science &bull; ML &bull; Python
          </p>
        </div>
      </div>

      {/* Left & Right Editorial Bios (visible in Hero Ring View on larger screens) */}
      <aside
        className="pointer-events-none fixed top-1/2 left-8 z-10 hidden max-w-[230px] -translate-y-1/2 lg:block"
        style={{ opacity: heroOpacity }}
      >
        <p className="text-xs leading-relaxed text-white/85 drop-shadow-[0_2px_10px_rgba(2,12,35,0.6)]">
          {SITE_CONFIG.leftBio}
        </p>
      </aside>

      <aside
        className="pointer-events-none fixed top-1/2 right-8 z-10 hidden max-w-[230px] -translate-y-1/2 text-right lg:block"
        style={{ opacity: heroOpacity }}
      >
        <p className="text-xs leading-relaxed text-white/85 drop-shadow-[0_2px_10px_rgba(2,12,35,0.6)]">
          {SITE_CONFIG.rightBio}
        </p>
      </aside>

      {/* Character "Hii!" Speech Bubble */}
      {greetState.visible && !selectedProject && !contactOpen && !aboutOpen && (
        <div
          key={greetState.count}
          ref={charBubbleRef}
          className="animate-bubble-pop pointer-events-none fixed z-30"
          style={{ left: '50%', top: '34%' }}
        >
          <div className="relative rounded-2xl border border-white/25 bg-white px-4 py-2 text-sm font-semibold text-slate-950 shadow-xl shadow-sky-950/40">
            <span>{GREETINGS[(greetState.count - 1) % GREETINGS.length]}</span>
            <span className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 bg-white" />
          </div>
        </div>
      )}

      {/* Cursor-Following Card Hover Tooltip */}
      {hoveredInfo && !selectedProject && !contactOpen && !aboutOpen && (
        <div
          className="pointer-events-none fixed z-30 -translate-x-1/2 -translate-y-full pb-3 transition-opacity duration-150"
          style={{
            left: hoveredInfo.x,
            top: hoveredInfo.y - 8,
          }}
        >
          <div className="rounded-xl border border-white/15 bg-[#061126]/90 px-3.5 py-2 shadow-xl backdrop-blur-md">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-white">
                {hoveredInfo.project.title}
              </span>
              {hoveredInfo.project.status && (
                <span className="rounded-full bg-sky-400/15 px-2 py-0.5 text-[9px] font-medium text-sky-200">
                  {hoveredInfo.project.status}
                </span>
              )}
            </div>
            <div className="mt-0.5 text-[11px] text-sky-300/85">
              {hoveredInfo.project.subtitle}
            </div>
          </div>
        </div>
      )}

      {/* Bottom HUD Bar (fades out cleanly when About drawer is open so mobile bottom sheet & desktop character stay unobstructed) */}
      <footer
        className={`pointer-events-none fixed inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2.5 px-4 pt-2 pb-4 transition-opacity duration-300 sm:px-9 sm:py-7 md:flex-row md:flex-wrap md:items-end md:justify-between md:gap-4 ${
          aboutOpen ? 'opacity-0' : 'opacity-100'
        }`}
      >
        {/* Top/Left Controls Row on Mobile */}
        <div className="pointer-events-auto flex w-full items-center justify-between gap-2 md:w-auto md:justify-start">
          {!inGalleryMode ? (
            <button
              type="button"
              onClick={stepIntoWork}
              className={`animate-scroll-cue mx-auto inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] transition sm:text-xs md:mx-0 ${pillSurfaceClass}`}
            >
              <ArrowDown className="h-3.5 w-3.5 text-sky-300" />
              <span>Scroll or tap to step into my work</span>
            </button>
          ) : (
            <div className="flex w-full items-center justify-between gap-2 md:w-auto md:justify-start">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <div
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] sm:px-3.5 sm:text-xs ${pillSurfaceClass}`}
                >
                  <MousePointerClick className="h-3.5 w-3.5 shrink-0 text-sky-300" />
                  <span className="hidden sm:inline">Click a project to open it</span>
                  <span className="sm:hidden">Tap project or me</span>
                </div>
                <button
                  type="button"
                  onClick={backToOverview}
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] transition sm:px-3 sm:text-xs ${pillSurfaceClass}`}
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Overview</span>
                </button>
              </div>

              {/* Compact Mobile Orbit Controls */}
              <div className="flex items-center gap-1 rounded-full border border-white/15 bg-slate-950/55 px-1.5 py-1 backdrop-blur-md md:hidden">
                <button
                  type="button"
                  onClick={() => rotateGallery(-1)}
                  aria-label="Rotate gallery left"
                  className="flex h-6 w-6 items-center justify-center rounded-full text-white/80 active:bg-white/15"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <span className="px-1 text-[10px] font-medium tracking-wider text-white/75 uppercase">
                  Orbit
                </span>
                <button
                  type="button"
                  onClick={() => rotateGallery(1)}
                  aria-label="Rotate gallery right"
                  className="flex h-6 w-6 items-center justify-center rounded-full text-white/80 active:bg-white/15"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Desktop Center Gallery Orbit Controls */}
        {inGalleryMode && (
          <div className="pointer-events-auto hidden items-center gap-2 rounded-full border border-white/15 bg-slate-950/55 px-2.5 py-1 backdrop-blur-md md:flex">
            <button
              type="button"
              onClick={() => rotateGallery(-1)}
              aria-label="Rotate gallery left"
              className="flex h-7 w-7 items-center justify-center rounded-full text-white/75 transition hover:bg-white/10 hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-2 text-[11px] font-medium tracking-wider text-white/70 uppercase">
              Drag or Orbit
            </span>
            <button
              type="button"
              onClick={() => rotateGallery(1)}
              aria-label="Rotate gallery right"
              className="flex h-7 w-7 items-center justify-center rounded-full text-white/75 transition hover:bg-white/10 hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Bottom-Right Social Pill Links */}
        <nav className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 md:justify-end">
          {SITE_CONFIG.socials.map((social) => (
            <a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noreferrer"
              className={`rounded-full border px-2.5 py-1 text-[10px] font-medium transition sm:px-3 sm:py-1.5 sm:text-[11px] ${pillSurfaceClass}`}
            >
              {social.label}
            </a>
          ))}
        </nav>
      </footer>

      {/* Lazy-Loaded Modals */}
      <Suspense fallback={null}>
        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          onNavigate={handleNavigateModal}
        />

        <AboutModal
          open={aboutOpen}
          onClose={() => setAboutOpen(false)}
          onOpenContact={() => setContactOpen(true)}
          themeMode={themeMode}
        />

        <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} />
      </Suspense>
    </div>
  );
}
