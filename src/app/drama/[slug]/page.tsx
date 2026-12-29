import { Suspense } from 'react';
import { connection } from 'next/server';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  Clock,
  Download,
  FileText,
  Languages,
  Loader2,
  Subtitles,
} from 'lucide-react';
import { supabase } from '../../../lib/supabase';

type SubtitleRow = {
  id: number;
  season: number;
  episode: number;
  lang: string;
  file_path: string;
  image_url?: string | null;
};

async function Episodes({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;

  const { data: drama, error } = await supabase
    .from('dramas')
    .select('title, image_url, subtitles(*)')
    .eq('slug', slug)
    .order('season', { referencedTable: 'subtitles' })
    .order('episode', { referencedTable: 'subtitles' })
    .maybeSingle();

  if (error) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-10">
        <div className="animate-scale-in flex items-center gap-3 rounded-xl border border-rose-500/25 bg-rose-500/10 p-4 text-sm text-rose-200">
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-400" />
          <p>{error.message}</p>
        </div>
      </div>
    );
  }
  if (!drama) notFound();

  const dramaBg = (drama as { image_url?: string | null }).image_url || '/mehmet-bg.webp';
  const subtitles = (drama.subtitles ?? []) as SubtitleRow[];

  return (
    <div className="animate-fade-up relative w-full">
      {/* Full-width Cinematic Hero Backdrop (edge-to-edge, fades cleanly into Episodes) */}
      <section className="relative flex min-h-[380px] w-full flex-col justify-between overflow-hidden sm:min-h-[460px] lg:min-h-[520px]">
        <img
          src={dramaBg}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top opacity-80"
        />
        {/* Soft left fade for title legibility + strong bottom fade into #07070a */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07070a] via-[#07070a]/35 via-45% to-[#07070a]/15"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#07070a]/85 via-[#07070a]/30 to-transparent"
        />

        {/* Top Bar inside Hero: Left-aligned Home button */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pt-5 sm:px-6 lg:px-10">
          <Link
            href="/"
            className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/45 px-4 py-2 text-xs font-semibold tracking-wide text-zinc-200 backdrop-blur-md transition-all hover:border-amber-400/50 hover:bg-black/65 hover:text-amber-300"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
            <span>Home</span>
          </Link>
        </div>

        {/* Bottom-aligned Hero Title & Metadata (same container as Episodes grid) */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pt-20 pb-8 sm:px-6 sm:pb-10 lg:px-10">
          <p className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.2em] text-amber-400 uppercase drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
            <Subtitles className="h-3.5 w-3.5" />
            <span>Subtitle Archive</span>
          </p>

          <h1 className="font-display max-w-3xl text-3xl font-bold tracking-wide text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.95)] sm:text-5xl lg:text-6xl">
            {drama.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-2.5 text-xs font-medium text-zinc-200">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-black/55 px-3.5 py-1.5 text-amber-300 backdrop-blur-md">
              <FileText className="h-3.5 w-3.5" />
              {subtitles.length} {subtitles.length === 1 ? 'Subtitle' : 'Subtitles'}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-3.5 py-1.5 backdrop-blur-md">
              <Languages className="h-3.5 w-3.5 text-amber-400" />
              Urdu &amp; English
            </span>
            <span className="inline-flex items-center rounded-full border border-white/15 bg-black/55 px-3.5 py-1.5 text-zinc-300 uppercase backdrop-blur-md">
              .SRT
            </span>
          </div>
        </div>
      </section>

      {/* Episodes Directory (exact same left/right alignment as Hero Title) */}
      <section className="relative z-10 mx-auto w-full max-w-7xl px-4 pt-2 pb-16 sm:px-6 lg:px-10">
        <div className="mb-6 flex items-center justify-between gap-4 border-b border-white/10 pb-3.5">
          <h2 className="font-display text-lg font-bold tracking-wider text-white sm:text-xl">
            Episodes
          </h2>
          <span className="text-xs font-medium text-zinc-400">
            {subtitles.length} {subtitles.length === 1 ? 'file' : 'files'} available
          </span>
        </div>

        {/* Empty State */}
        {subtitles.length === 0 && (
          <div className="animate-scale-in card-cinematic flex flex-col items-center justify-center rounded-2xl px-6 py-16 text-center">
            <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-amber-400/25 bg-amber-500/10 text-amber-300">
              <Clock className="h-6 w-6" />
            </span>
            <p className="font-display text-xl font-bold tracking-wide text-amber-200">
              Coming Soon
            </p>
            <p className="mt-1.5 max-w-sm text-sm text-zinc-400">
              Subtitles for this drama will be uploaded soon. Please check back later.
            </p>
          </div>
        )}

        {/* Responsive Episode Cards Grid (1 col mobile / 2 tablet / 3 desktop) */}
        {subtitles.length > 0 && (
          <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {subtitles.map((s, idx) => {
              const fileName = `${slug}-s${s.season}e${s.episode}.${s.lang}.srt`;
              const { data } = supabase.storage
                .from('subs')
                .getPublicUrl(s.file_path, { download: fileName });
              const isUrdu = s.lang === 'ur';

              return (
                <li
                  key={s.id}
                  className="animate-fade-up card-cinematic group relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-2xl p-5 hover:-translate-y-1"
                  style={{ animationDelay: `${Math.min(idx * 35, 350)}ms` }}
                >
                  {/* Episode faded background image (no separate thumbnail box) */}
                  {s.image_url && (
                    <>
                      <img
                        src={s.image_url}
                        alt=""
                        aria-hidden="true"
                        loading="lazy"
                        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-55 transition-transform duration-500 ease-out group-hover:scale-105 group-hover:opacity-70"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090d] via-[#09090d]/70 to-[#09090d]/25"
                      />
                    </>
                  )}

                  {/* Top Row: Episode Badge */}
                  <div className="relative z-10 flex items-start justify-between gap-2">
                    <span className="inline-flex items-center rounded-lg border border-amber-400/35 bg-black/55 px-2.5 py-1 text-xs font-bold tracking-wider text-amber-300 backdrop-blur-sm">
                      S{s.season}:E{s.episode}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm ${
                        isUrdu
                          ? 'border-amber-400/30 bg-black/55 text-amber-300'
                          : 'border-sky-400/30 bg-black/55 text-sky-300'
                      }`}
                    >
                      <Languages className="h-3 w-3" />
                      {s.lang === 'ur' ? 'Urdu' : 'English'}
                    </span>
                  </div>

                  {/* Bottom Row: Title & Download Button */}
                  <div className="relative z-10 mt-10 flex flex-col gap-3">
                    <div>
                      <p className="font-display text-lg font-bold tracking-wide text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
                        Season {s.season}, Episode {s.episode}
                      </p>
                      <p className="mt-0.5 text-[11px] font-medium tracking-wider text-zinc-400 uppercase">
                        .SRT Subtitle File
                      </p>
                    </div>

                    <a
                      href={data.publicUrl}
                      className="btn-gold inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm"
                    >
                      <Download className="h-4 w-4" />
                      <span>Download</span>
                    </a>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function DramaPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <main className="relative w-full overflow-x-clip">
      <Suspense
        fallback={
          <div className="mx-auto flex min-h-[60vh] max-w-7xl flex-col items-center justify-center gap-3 px-4 text-zinc-400 sm:px-6 lg:px-10">
            <Loader2 className="h-7 w-7 animate-spin text-amber-400" />
            <p className="text-sm font-medium">Loading...</p>
          </div>
        }
      >
        <Episodes params={params} />
      </Suspense>
    </main>
  );
}
