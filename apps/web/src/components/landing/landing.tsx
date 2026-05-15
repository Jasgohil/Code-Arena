"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { listTournaments, type Tournament } from "@/services/tournaments";
import { useAuth } from "@/hooks/useAuth";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay, duration: 0.6, ease: "easeOut" }
  })
};

const stats = [
  { label: "Live arenas", value: "--" },
  { label: "Active coders", value: "4.2k" },
  { label: "Avg. match time", value: "5 min" }
];

const features = [
  {
    title: "AI judge engine",
    desc: "Groq-powered analysis compares correctness, complexity, and clarity in seconds."
  },
  {
    title: "Real-time brackets",
    desc: "Automatic pairings, live progression, and spectator-ready brackets."
  },
  {
    title: "Battle rooms",
    desc: "Timed Monaco editor matches with synced timers and instant submissions."
  }
];

const steps = [
  {
    step: "01",
    title: "Join a tournament",
    desc: "Pick Solo or Duo, register, and queue up for the next bracket."
  },
  {
    step: "02",
    title: "Battle in real time",
    desc: "Code with a five-minute timer and shared test cases."
  },
  {
    step: "03",
    title: "AI decides",
    desc: "Groq AI ranks both submissions and advances the winner."
  }
];

const testimonials = [
  {
    name: "Nova Team",
    quote: "Feels like esports, but for algorithms. The live brackets are addictive."
  },
  {
    name: "Byte Bros",
    quote: "We finally have a place to scrim with real judging and instant feedback."
  }
];

export function Landing() {
  const { user } = useAuth();
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    listTournaments()
      .then((data) => {
        if (mounted) {
          setTournaments(data);
        }
      })
      .catch((err) => {
        if (mounted) {
          setError(err instanceof Error ? err.message : "Failed to load tournaments");
        }
      })
      .finally(() => {
        if (mounted) {
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  const liveCount = useMemo(
    () => tournaments.filter((tournament) => tournament.status === "in_progress").length,
    [tournaments]
  );

  return (
    <main className="arena-grid min-h-screen">
      <div className="pointer-events-none absolute inset-0 scanline opacity-30" />
      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-24 px-6 pb-20 pt-16">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs uppercase tracking-[0.4em] text-slate-400">CodeArena</div>
          <nav className="flex flex-wrap items-center gap-4 text-xs uppercase tracking-[0.3em] text-slate-400">
            <Link href="/dashboard" className="hover:text-white">Dashboard</Link>
            <Link href="/match/preview" className="hover:text-white">Match</Link>
            <Link href="/admin" className="hover:text-white">Admin</Link>
            {user ? (
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-slate-200">
                {user.username}
              </span>
            ) : (
              <div className="flex gap-3">
                <Link href="/auth/login" className="hover:text-white">Login</Link>
                <Link href="/auth/signup" className="hover:text-white">Signup</Link>
              </div>
            )}
          </nav>
        </header>
        <section className="grid items-center gap-16 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-8">
            <motion.div
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.3em] text-neon-cyan"
            >
              Live AI Hackathon Arena
            </motion.div>
            <motion.h1
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              custom={0.1}
              className="text-4xl font-semibold leading-tight text-white md:text-6xl"
            >
              CodeArena turns coding into a real-time tournament spectacle.
            </motion.h1>
            <motion.p
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              custom={0.2}
              className="max-w-xl text-base text-slate-200 md:text-lg"
            >
              Battle in five-minute rounds, climb live brackets, and let Groq AI judge the best
              solution across correctness, optimization, and clarity.
            </motion.p>
            <motion.div
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              custom={0.3}
              className="flex flex-wrap gap-4"
            >
              <Button size="lg" asChild>
                <Link href={user ? "/dashboard" : "/auth/signup"}>Enter the Arena</Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link href="/match/preview">Watch a Live Match</Link>
              </Button>
            </motion.div>
            <div className="flex flex-wrap gap-8">
              {stats.map((item) => (
                <div key={item.label} className="space-y-1">
                  <div className="text-2xl font-semibold text-white">
                    {item.label === "Live arenas" ? liveCount.toString() : item.value}
                  </div>
                  <div className="text-xs uppercase tracking-[0.25em] text-slate-400">
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="relative">
            <div className="absolute inset-0 animate-float rounded-[2.5rem] bg-gradient-to-br from-neon-cyan/20 via-transparent to-neon-pink/30 blur-2xl" />
            <div className="relative rounded-[2.5rem] border border-white/10 bg-slate-950/60 p-8 shadow-2xl">
              <div className="flex items-center justify-between text-xs uppercase tracking-[0.3em] text-slate-400">
                <span>Live Match</span>
                <span className="text-neon-cyan">00:42</span>
              </div>
              <div className="mt-6 space-y-4">
                <div className="rounded-2xl bg-slate-900/80 p-4">
                  <div className="text-sm text-neon-pink">Team Pulse</div>
                  <div className="mt-3 font-[var(--font-jetbrains-mono)] text-xs text-slate-300">
                    for (let i = 0; i &lt; n; i++) solve(i)
                  </div>
                </div>
                <div className="rounded-2xl border border-neon-cyan/40 bg-slate-900/80 p-4">
                  <div className="text-sm text-neon-cyan">Team Vector</div>
                  <div className="mt-3 font-[var(--font-jetbrains-mono)] text-xs text-slate-300">
                    while (queue.length) bfs(queue.shift())
                  </div>
                </div>
                <div className="rounded-2xl bg-gradient-to-r from-neon-cyan/15 to-neon-pink/15 p-4 text-sm text-slate-200">
                  AI Verdict: Vector leads on complexity, Pulse leads on readability.
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-3">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.4 }}
              variants={fadeUp}
              custom={index * 0.1}
              className="rounded-3xl border border-white/10 bg-slate-950/60 p-6"
            >
              <h3 className="text-lg font-semibold text-white">{feature.title}</h3>
              <p className="mt-3 text-sm text-slate-300">{feature.desc}</p>
            </motion.div>
          ))}
        </section>

        <section className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <div className="text-xs uppercase tracking-[0.4em] text-neon-lime">How it works</div>
            <h2 className="mt-4 text-3xl font-semibold text-white">Four rounds. Eight teams. One champion.</h2>
            <p className="mt-4 text-sm text-slate-300">
              Brackets generate instantly, timers sync across players, and AI decides matchups at
              the buzzer.
            </p>
          </div>
          <div className="grid gap-6">
            {steps.map((step) => (
              <div key={step.step} className="rounded-3xl border border-white/10 bg-slate-950/60 p-6">
                <div className="text-xs uppercase tracking-[0.4em] text-slate-500">{step.step}</div>
                <div className="mt-3 text-lg font-semibold text-white">{step.title}</div>
                <div className="mt-2 text-sm text-slate-300">{step.desc}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-8 rounded-[2.5rem] border border-white/10 bg-gradient-to-r from-slate-950/80 via-slate-900/70 to-slate-950/80 p-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-4">
            <h2 className="text-3xl font-semibold text-white">Live tournaments are heating up now.</h2>
            <p className="text-sm text-slate-300">
              Spectate ongoing battles, follow teams, and get notified when new brackets open.
            </p>
            <Button variant="outline" size="md" asChild>
              <Link href="/dashboard">Browse live arenas</Link>
            </Button>
            {loading ? <p className="text-xs text-slate-400">Loading tournaments...</p> : null}
            {error ? <p className="text-xs text-neon-pink">{error}</p> : null}
          </div>
          <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-6">
            <div className="text-xs uppercase tracking-[0.4em] text-slate-400">Leaderboard</div>
            <div className="mt-4 space-y-3">
              {tournaments.length === 0 ? (
                <div className="text-sm text-slate-300">No tournaments yet.</div>
              ) : (
                tournaments.slice(0, 3).map((tournament, index) => (
                  <div key={tournament._id} className="flex items-center justify-between text-sm">
                    <span className="text-slate-200">
                      {index + 1}. {tournament.name}
                    </span>
                    <span className="text-neon-cyan">{tournament.status}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        <section className="grid gap-8 lg:grid-cols-2">
          {testimonials.map((item) => (
            <div key={item.name} className="rounded-3xl border border-white/10 bg-slate-950/60 p-6">
              <p className="text-sm text-slate-200">“{item.quote}”</p>
              <div className="mt-4 text-xs uppercase tracking-[0.4em] text-neon-pink">
                {item.name}
              </div>
            </div>
          ))}
        </section>

        <footer className="flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 md:flex-row">
          <span>CodeArena 2026 - Real-time AI hackathon tournaments.</span>
          <div className="flex gap-6">
            <span>Docs</span>
            <span>Careers</span>
            <span>Support</span>
          </div>
        </footer>
      </div>
    </main>
  );
}
