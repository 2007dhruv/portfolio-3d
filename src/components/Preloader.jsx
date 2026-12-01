import { useEffect, useRef, useState } from 'react';
import { SITE_CONFIG } from '../data/projects';

export default function Preloader({ isReady, audioProgress = 0, onComplete }) {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);

  const isReadyRef = useRef(isReady);
  isReadyRef.current = isReady;

  const audioProgressRef = useRef(audioProgress);
  audioProgressRef.current = audioProgress;

  useEffect(() => {
    let rafId = 0;
    const start = performance.now();
    let lastShown = 0;

    const tick = (now) => {
      const elapsed = now - start;
      // Blend time easing with real 15s-audio chunk download progress
      const minDuration = 1000;
      const timeFrac = Math.min(1, elapsed / minDuration);
      const easedTime = 1 - Math.pow(1 - timeFrac, 2.2);

      // Cap at 92% until both 3D scene & first 15s audio chunk are ready (or 9s safety cap)
      const readyNow = isReadyRef.current || elapsed > 9000;
      const combinedTarget = readyNow
        ? Math.round(easedTime * 100)
        : Math.round(Math.min(92, easedTime * 58 + audioProgressRef.current * 34));

      if (combinedTarget > lastShown) {
        lastShown = combinedTarget;
        setProgress(combinedTarget);
      }

      if (lastShown < 100) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    if (progress < 100) return;

    const holdTimer = setTimeout(() => {
      setExiting(true);
    }, 180);

    const doneTimer = setTimeout(() => {
      onComplete?.();
    }, 1060);

    return () => {
      clearTimeout(holdTimer);
      clearTimeout(doneTimer);
    };
  }, [progress, onComplete]);

  return (
    <div
      aria-hidden={exiting}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#020814] transition-transform duration-[850ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${
        exiting ? '-translate-y-full pointer-events-none' : 'translate-y-0'
      }`}
    >
      {/* Subtle radial glow behind centered DG */}
      <div className="pointer-events-none absolute h-72 w-72 rounded-full bg-sky-500/10 blur-3xl" />

      <div className="relative flex flex-col items-center text-center">
        <div className="text-5xl font-semibold tracking-tight text-white sm:text-6xl">
          D<span className="font-serif-display font-normal italic text-sky-300">G</span>
          <span className="text-sky-400">.</span>
        </div>

        <div className="mt-2 text-[11px] font-medium tracking-[0.24em] text-white/45 uppercase">
          {SITE_CONFIG.fullName}
        </div>

        {/* Progress Bar */}
        <div className="mt-7 h-[2px] w-48 overflow-hidden rounded-full bg-white/12 sm:w-56">
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-400 via-blue-400 to-white transition-[width] duration-100 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* 0 to 100% Tabular Counter */}
        <div className="mt-3 flex items-center gap-2 text-xs font-medium tracking-wider text-white/75 tabular-nums">
          <span>{progress}%</span>
          <span className="text-white/30">&bull;</span>
          <span className="text-[11px] text-white/50">
            {progress < 100 ? 'Loading 3D & Audio' : 'Ready'}
          </span>
        </div>
      </div>
    </div>
  );
}
