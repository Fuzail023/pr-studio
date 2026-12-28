'use client';

import { useEffect, useState, type FormEvent } from 'react';
import type { Session } from '@supabase/supabase-js';
import {
    AlertCircle,
    Loader2,
    Lock,
    LogOut,
    Mail,
    ShieldCheck,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import AdminPanel from './AdminPanel';

export default function AdminPage() {
    const [session, setSession] = useState<Session | null>(null);
    const [loading, setLoading] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        // pehli dafa aur har login/logout par chalta hai
        const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
            setSession(newSession);
            setLoading(false);
        });
        return () => data.subscription.unsubscribe();
    }, []);

    async function handleLogin(e: FormEvent) {
        e.preventDefault();
        setError('');
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) setError(error.message);
    }

    if (loading) {
        return (
            <main className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center gap-3 px-4 text-zinc-400">
                <Loader2 className="h-7 w-7 animate-spin text-amber-400" />
                <p className="text-sm font-medium">Loading...</p>
            </main>
        );
    }

    if (!session) {
        return (
            <main className="relative mx-auto flex min-h-[75vh] max-w-md items-center justify-center px-4 py-12">
                <div
                    aria-hidden="true"
                    className="animate-glow-pulse pointer-events-none absolute top-1/2 left-1/2 -z-10 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-500/12 blur-3xl"
                />

                <form
                    onSubmit={handleLogin}
                    className="gold-panel animate-scale-in w-full rounded-3xl p-7 sm:p-8"
                >
                    <div className="mb-7 text-center">
                        <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-400/30 bg-gradient-to-br from-amber-500/20 to-amber-900/10 text-amber-300 shadow-[0_0_24px_rgba(212,175,55,0.2)]">
                            <ShieldCheck className="h-7 w-7" />
                        </span>
                        <h1 className="font-display text-2xl font-bold tracking-wide text-white">
                            Admin Login
                        </h1>
                        <p className="mt-1.5 text-xs text-zinc-400">
                            Sign in to manage dramas &amp; subtitle uploads
                        </p>
                    </div>

                    <div className="grid gap-4">
                        <div className="group relative">
                            <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500 transition-colors group-focus-within:text-amber-400" />
                            <input
                                type="email"
                                placeholder="Email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full rounded-xl border border-white/10 bg-[#0c0c12] py-3 pr-4 pl-10 text-sm text-white placeholder-zinc-500 transition-all focus:border-amber-400/50 focus:ring-2 focus:ring-amber-400/20 focus:outline-none"
                            />
                        </div>

                        <div className="group relative">
                            <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500 transition-colors group-focus-within:text-amber-400" />
                            <input
                                type="password"
                                placeholder="Password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full rounded-xl border border-white/10 bg-[#0c0c12] py-3 pr-4 pl-10 text-sm text-white placeholder-zinc-500 transition-all focus:border-amber-400/50 focus:ring-2 focus:ring-amber-400/20 focus:outline-none"
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn-gold mt-1 w-full rounded-xl py-3 text-sm tracking-wide"
                        >
                            Login
                        </button>

                        {error && (
                            <div className="animate-scale-in flex items-center gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
                                <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                                <p>{error}</p>
                            </div>
                        )}
                    </div>
                </form>
            </main>
        );
    }

    return (
        <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
            {/* Admin Top Bar */}
            <header className="gold-panel animate-fade-up flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3.5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-500/15 text-amber-300">
                        <ShieldCheck className="h-5 w-5" />
                    </span>
                    <div>
                        <h1 className="font-display text-lg font-bold tracking-wide text-white sm:text-xl">
                            Admin Dashboard
                        </h1>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-zinc-400">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                            <span>Login: {session.user.email}</span>
                        </p>
                    </div>
                </div>

                <button
                    onClick={() => supabase.auth.signOut()}
                    className="inline-flex w-fit items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-zinc-200 transition-all hover:border-rose-400/40 hover:bg-rose-500/12 hover:text-rose-200"
                >
                    <LogOut className="h-4 w-4" />
                    <span>Logout</span>
                </button>
            </header>

            <AdminPanel />
        </main>
    );
}
