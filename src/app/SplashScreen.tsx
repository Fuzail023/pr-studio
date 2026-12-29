'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Clapperboard } from 'lucide-react';

type Phase = 'loading' | 'flying' | 'done';

export default function SplashScreen() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');
  const [phase, setPhase] = useState<Phase>(() => (isAdmin ? 'done' : 'loading'));
  const [targetTransform, setTargetTransform] = useState<string>(
    'translate3d(0px, 0px, 0px) scale(1.65)'
  );
  const logoRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isAdmin || phase === 'done') return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const headerLogo = document.getElementById('navbar-brand-logo');
    if (headerLogo) {
      headerLogo.style.opacity = '0';
      headerLogo.style.transition = 'opacity 250ms ease';
    }

    const timers: number[] = [];
    let cancelled = false;
    let launched = false;

    const later = (fn: () => void, ms: number) => {
      const id = window.setTimeout(fn, ms);
      timers.push(id);
      return id;
    };

    const startFly = () => {
      if (cancelled || launched) return;
      launched = true;

      if (prefersReduced) {
        if (headerLogo) headerLogo.style.opacity = '1';
        setPhase('done');
        return;
      }

      const splashEl = logoRef.current;
      const targetEl = document.getElementById('navbar-brand-logo');

      if (splashEl && targetEl) {
        const sRect = splashEl.getBoundingClientRect();
        const tRect = targetEl.getBoundingClientRect();
        const dx = tRect.left + tRect.width / 2 - (sRect.left + sRect.width / 2);
        const dy = tRect.top + tRect.height / 2 - (sRect.top + sRect.height / 2);
        setTargetTransform(`translate3d(${dx}px, ${dy}px, 0px) scale(1)`);
      } else {
        setTargetTransform('translate3d(0px, -42vh, 0px) scale(1)');
      }

      setPhase('flying');

      // Fade real navbar logo in just before removing the splash overlay
      later(() => {
        const el = document.getElementById('navbar-brand-logo');
        if (el) el.style.opacity = '1';
      }, 650);

      later(() => {
        setPhase('done');
      }, 880);
    };

    const scheduleLaunch = () => {
      later(startFly, 750);
    };

    if (document.readyState === 'complete') {
      scheduleLaunch();
    } else {
      window.addEventListener('load', scheduleLaunch, { once: true });
      later(startFly, 1800);
    }

    return () => {
      cancelled = true;
      window.removeEventListener('load', scheduleLaunch);
      for (const id of timers) window.clearTimeout(id);
      const el = document.getElementById('navbar-brand-logo');
      if (el) el.style.opacity = '1';
    };
    // Only run on initial mount (or if leaving /admin)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  if (isAdmin || phase === 'done') return null;

  const isFlying = phase === 'flying';

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[100] flex items-center justify-center ${
        isFlying ? 'pointer-events-none' : ''
      }`}
    >
      {/* Obsidian cinematic backdrop (fades independently so logo stays crisp while flying) */}
      <div
        className={`absolute inset-0 bg-[#07070a] transition-opacity duration-700 ease-out ${
          isFlying ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="absolute top-1/2 left-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-500/12 blur-3xl" />
      </div>

      {/* Centered Logo that flies to #navbar-brand-logo */}
      <div
        ref={logoRef}
        style={{
          transform: targetTransform,
          transition: isFlying
            ? 'transform 750ms cubic-bezier(0.22, 1, 0.36, 1)'
            : 'none',
          willChange: 'transform',
        }}
        className="relative z-10 flex items-center gap-2.5 select-none"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/35 bg-gradient-to-br from-amber-500/25 to-amber-700/15 text-amber-400 shadow-[0_0_28px_rgba(212,175,55,0.3)]">
          <Clapperboard className="h-4.5 w-4.5" />
        </span>
        <div className="flex flex-col leading-none">
          <span className="font-display text-sm font-bold tracking-[0.14em] text-amber-100 sm:text-base">
            PR <span className="text-amber-400">STUDIO</span>
          </span>
          <span className="mt-0.5 text-[10px] font-medium tracking-[0.2em] text-zinc-400 uppercase">
            Turkish Subtitles
          </span>
        </div>
      </div>

      {/* Subtle gold loading bar underneath */}
      <div
        className={`absolute top-[calc(50%+62px)] left-1/2 h-[2px] w-36 -translate-x-1/2 overflow-hidden rounded-full bg-white/10 transition-opacity duration-300 ${
          isFlying ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="animate-splash-progress h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-amber-400 to-transparent" />
      </div>
    </div>
  );
}
