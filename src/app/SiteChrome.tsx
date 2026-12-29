'use client';

import { Suspense, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Clapperboard, /* Home, */ ShieldCheck } from 'lucide-react';
import SplashScreen from './SplashScreen';

function SiteHeader() {
  const pathname = usePathname();
  if (pathname?.startsWith('/admin')) return null;

  return (
    <header className="sticky top-0 z-40 border-b border-white/8 bg-[#07070a]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link
          id="navbar-brand-logo"
          href="/"
          className="group flex items-center gap-2.5 focus:outline-none"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/30 bg-gradient-to-br from-amber-500/20 to-amber-700/10 text-amber-400 shadow-[0_0_20px_rgba(212,175,55,0.18)] transition-transform duration-300 group-hover:scale-105">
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
        </Link>

        <nav className="flex items-center gap-1.5 sm:gap-2">
          {/* Home button temporarily commented out for later use
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-zinc-300 transition-colors hover:bg-white/6 hover:text-amber-300"
          >
            <Home className="h-4 w-4" />
            <span>Home</span>
          </Link>
          */}
        </nav>
      </div>
    </header>
  );
}

function SiteFooter() {
  const pathname = usePathname();
  if (pathname?.startsWith('/admin')) return null;

  return (
    <footer className="mt-16 border-t border-white/6 bg-[#060608]/80">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-4 py-6 text-center text-xs text-zinc-500 sm:flex-row sm:px-6">
        <p className="flex items-center gap-1.5">
          <Clapperboard className="h-3.5 w-3.5 text-amber-500/70" />
          <span>
            <span className="font-semibold text-zinc-300">PR Studio</span> — Turkish Drama Subtitles
          </span>
        </p>

        <div className="flex items-center gap-4">
          <Link
            href="/privacy-policy"
            className="text-zinc-400 transition-colors hover:text-amber-300"
          >
            Privacy Policy
          </Link>
          <span className="text-zinc-700" aria-hidden="true">•</span>
          <Link
            href="/admin"
            aria-label="Admin"
            className="inline-flex items-center gap-1 text-zinc-600 transition-colors hover:text-amber-400/80"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Admin</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}

export default function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <>
      <Suspense fallback={null}>
        <SplashScreen />
      </Suspense>

      <Suspense fallback={null}>
        <SiteHeader />
      </Suspense>

      <div className="flex-1">{children}</div>

      <Suspense fallback={null}>
        <SiteFooter />
      </Suspense>
    </>
  );
}
