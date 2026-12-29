'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
    ChevronRight,
    Clock,
    Film,
    Search,
    Subtitles,
} from 'lucide-react';

type Drama = { id: number; title: string; slug: string; image_url?: string | null; subtitles: { id: number }[] };

export default function DramaSearch({ dramas }: { dramas: Drama[] }) {
    const [q, setQ] = useState('');
    // slug bhi check hota hai, taake "dirilis" likhne par "Diriliş" mile
    const term = q.trim().toLowerCase();
    const list = dramas.filter(
        (d) => d.title.toLowerCase().includes(term) || d.slug.includes(term.replace(/\s+/g, '-'))
    );

    return (
        <div className="animate-fade-up" style={{ animationDelay: '100ms' }}>
            {/* Search Bar */}
            <div className="mx-auto max-w-2xl">
                <div className="group relative">
                    <Search className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-zinc-500 transition-colors group-focus-within:text-amber-400" />
                    <input
                        type="search"
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                        placeholder="Drama search karen..."
                        aria-label="Drama search"
                        className="w-full rounded-2xl border border-white/10 bg-[#12121a]/90 py-3.5 pr-4 pl-12 text-sm text-white placeholder-zinc-500 shadow-[0_8px_30px_rgba(0,0,0,0.35)] backdrop-blur-md transition-all focus:border-amber-400/50 focus:bg-[#161620] focus:ring-2 focus:ring-amber-400/20 focus:outline-none sm:text-base"
                    />
                </div>
                <div className="mt-3 flex items-center justify-between px-1 text-xs text-zinc-400">
                    <span className="inline-flex items-center gap-1.5">
                        <Film className="h-3.5 w-3.5 text-amber-400/80" />
                        Series Library
                    </span>
                    <span className="rounded-full border border-white/8 bg-white/4 px-2.5 py-0.5 font-medium text-zinc-300">
                        {list.length} {list.length === 1 ? 'Drama' : 'Dramas'}
                    </span>
                </div>
            </div>

            {/* Drama Grid */}
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((d, idx) => (
                    <li
                        key={d.id}
                        className="animate-fade-up"
                        style={{ animationDelay: `${Math.min(idx * 45, 360)}ms` }}
                    >
                        <Link
                            href={`/drama/${d.slug}`}
                            className="card-cinematic group relative flex h-full min-h-[156px] flex-col justify-between overflow-hidden rounded-2xl p-5 hover:-translate-y-1"
                        >
                            {/* Drama Card Background Image */}
                            <img
                                fetchPriority={idx < 2 ? 'high' : 'auto'}
                                loading={idx < 2 ? 'eager' : 'lazy'}
                                src={d.image_url || '/mehmet-bg.webp'}
                                alt=""
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-45 transition-transform duration-500 ease-out group-hover:scale-105 group-hover:opacity-60"
                            />
                            {/* Dark cinematic gradient overlay for text readability */}
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090d] via-[#09090d]/75 to-[#09090d]/35"
                            />

                            {/* Subtle top gold line on hover */}
                            <span
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-amber-400/60 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                            />

                            <div className="relative z-10 flex items-start justify-between gap-3">
                                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-400/25 bg-black/50 text-amber-400 backdrop-blur-sm transition-transform duration-300 group-hover:scale-105 group-hover:border-amber-400/45">
                                    <Film className="h-5 w-5" />
                                </span>

                                {d.subtitles.length === 0 ? (
                                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-amber-300 backdrop-blur-sm">
                                        <Clock className="h-3 w-3" />
                                        Coming Soon
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 backdrop-blur-sm">
                                        <Subtitles className="h-3 w-3" />
                                        {d.subtitles.length} {d.subtitles.length === 1 ? 'Sub' : 'Subs'}
                                    </span>
                                )}
                            </div>

                            <div className="relative z-10 mt-6 flex items-end justify-between gap-2">
                                <h2 className="font-display text-base font-bold tracking-wide text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] transition-colors group-hover:text-amber-300 sm:text-lg">
                                    {d.title}
                                </h2>
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-black/50 text-zinc-200 backdrop-blur-sm transition-all duration-300 group-hover:translate-x-0.5 group-hover:border-amber-400/50 group-hover:bg-amber-400/20 group-hover:text-amber-300">
                                    <ChevronRight className="h-4 w-4" />
                                </span>
                            </div>
                        </Link>
                    </li>
                ))}
            </ul>

            {/* Empty State */}
            {list.length === 0 && (
                <div className="animate-scale-in mt-8 flex flex-col items-center justify-center rounded-2xl border border-white/8 bg-[#111118]/75 px-6 py-14 text-center">
                    <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-amber-500/20 bg-amber-500/10 text-amber-400">
                        <Search className="h-5 w-5" />
                    </span>
                    <p className="text-base font-semibold text-zinc-200">Koi drama nahi mila.</p>
                    <p className="mt-1 text-xs text-zinc-500">
                        Try searching with a different spelling or title.
                    </p>
                </div>
            )}
        </div>
    );
}
