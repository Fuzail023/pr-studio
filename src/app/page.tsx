import { Suspense } from 'react';
import { AlertCircle, Download, Languages, Loader2, Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabase';
import DramaSearch from './DramaSearch';
import { cacheLife } from 'next/cache';

async function getDramas() {
  'use cache';
  cacheLife('minutes');
  const { data, error } = await supabase
    .from('dramas').select('*, subtitles(id)').order('title');
  if (error) throw new Error(error.message);
  return data;
}

async function DramaList() {
  let data;
  try {
    data = await getDramas();
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load dramas';
    return (
      <div className="animate-scale-in flex items-center gap-3 rounded-xl border border-rose-500/25 bg-rose-500/10 p-4 text-sm text-rose-200">
        <AlertCircle className="h-5 w-5 shrink-0 text-rose-400" />
        <p>{message}</p>
      </div>
    );
  }
  return <DramaSearch dramas={data} />;
}

export default function Home() {
  return (
    <main className="relative mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      {/* Ambient gold aura behind hero */}
      <div
        aria-hidden="true"
        className="animate-glow-pulse pointer-events-none absolute top-4 left-1/2 -z-10 h-64 w-[min(92vw,42rem)] -translate-x-1/2 rounded-full bg-amber-500/10 blur-3xl"
      />

      {/* Cinematic Hero Section */}
      <section className="animate-fade-up mb-10 text-center sm:mb-12">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-400/25 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold tracking-wider text-amber-300 uppercase">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Historical &amp; Action Series</span>
        </div>

        <h1 className="font-display text-3xl font-bold tracking-wide text-white sm:text-5xl">
          Turkish Drama{' '}
          <span className="bg-gradient-to-r from-amber-200 via-amber-400 to-yellow-500 bg-clip-text text-transparent">
            Subtitles
          </span>
        </h1>

        <p className="mx-auto mt-3.5 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
          Browse epic Turkish series and download clean, synced Urdu &amp; English{' '}
          <span className="font-medium text-zinc-200">.srt</span> subtitles instantly.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 text-xs text-zinc-300">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/8 bg-white/4 px-3 py-1.5">
            <Languages className="h-3.5 w-3.5 text-amber-400" />
            Urdu &amp; English
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/8 bg-white/4 px-3 py-1.5">
            <Download className="h-3.5 w-3.5 text-amber-400" />
            Direct .SRT Download
          </span>
        </div>
      </section>

      <Suspense
        fallback={
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-white/8 bg-[#111118]/70 py-16 text-zinc-400">
            <Loader2 className="h-6 w-6 animate-spin text-amber-400" />
            <p className="text-sm font-medium">Loading...</p>
          </div>
        }
      >
        <DramaList />
      </Suspense>
    </main>
  );
}
