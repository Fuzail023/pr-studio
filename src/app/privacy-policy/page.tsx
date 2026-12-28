import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowLeft,
  Cookie,
  Database,
  Download,
  FileCheck2,
  Shield,
  Sparkles,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Privacy Policy | PR Studio',
  description: 'Privacy policy for PR Studio Turkish Drama Subtitles.',
};

const sections = [
  {
    icon: Download,
    title: 'Subtitle Downloads',
    body: 'You do not need to create an account or submit personal details to browse series or download Urdu and English .srt subtitle files.',
  },
  {
    icon: Database,
    title: 'Information We Collect',
    body: 'We do not collect personal information from regular visitors. Only authorized administrators sign in using Supabase Authentication to manage dramas and subtitle uploads.',
  },
  {
    icon: Cookie,
    title: 'Cookies & Local Storage',
    body: 'Essential session storage is used solely for administrator login persistence. We do not use intrusive tracking cookies to sell or share visitor data.',
  },
  {
    icon: FileCheck2,
    title: 'Third-Party Services',
    body: 'This website uses Supabase for database and subtitle file storage. Downloading files connects directly to Supabase Storage under their standard security and privacy terms.',
  },
  {
    icon: Sparkles,
    title: 'Policy Updates',
    body: 'We may update this Privacy Policy as the website grows (for example, if new features or analytics are introduced). Changes will always be reflected on this page.',
  },
];

export default function PrivacyPolicyPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <Link
        href="/"
        className="group mb-6 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#12121a]/80 px-3.5 py-2 text-sm font-medium text-zinc-300 transition-all hover:border-amber-400/40 hover:text-amber-300"
      >
        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
        <span>Home</span>
      </Link>

      {/* Header Banner */}
      <section className="gold-panel animate-fade-up relative mb-8 overflow-hidden rounded-3xl p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-16 h-52 w-52 rounded-full bg-amber-500/12 blur-3xl"
        />
        <div className="relative flex items-start gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-amber-400/30 bg-gradient-to-br from-amber-500/20 to-amber-900/10 text-amber-300 shadow-[0_0_24px_rgba(212,175,55,0.2)]">
            <Shield className="h-7 w-7" />
          </span>
          <div>
            <p className="mb-1 text-[11px] font-semibold tracking-[0.18em] text-amber-400 uppercase">
              Legal &amp; Transparency
            </p>
            <h1 className="font-display text-2xl font-bold tracking-wide text-white sm:text-4xl">
              Privacy Policy
            </h1>
            <p className="mt-2 max-w-xl text-sm text-zinc-400">
              How PR Studio handles visitor data when you browse and download Turkish drama subtitles.
            </p>
          </div>
        </div>
      </section>

      {/* Policy Sections */}
      <div className="grid gap-4">
        {sections.map((section, idx) => {
          const Icon = section.icon;
          return (
            <section
              key={section.title}
              className="card-cinematic animate-fade-up rounded-2xl p-5 sm:p-6"
              style={{ animationDelay: `${Math.min(idx * 50, 300)}ms` }}
            >
              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-400/20 bg-amber-500/10 text-amber-400">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-base font-bold tracking-wide text-zinc-100 sm:text-lg">
                    {section.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
                    {section.body}
                  </p>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      <p className="mt-8 text-center text-xs text-zinc-500">
        Last updated: December 2026 — PR Studio
      </p>
    </main>
  );
}
