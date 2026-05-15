"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { listTeams, type Team } from "@/services/teams";
import {
  listTournaments,
  registerTournamentTeam,
  type Tournament
} from "@/services/tournaments";

const statusTone: Record<Tournament["status"], string> = {
  draft: "text-slate-400",
  open: "text-neon-cyan",
  in_progress: "text-neon-lime",
  completed: "text-neon-pink"
};

export default function TournamentsPage() {
  const { token } = useAuth();
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [registeringId, setRegisteringId] = useState<string | null>(null);
  const [selectedTeam, setSelectedTeam] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    setLoading(true);
    listTournaments()
      .then((data) => {
        if (active) {
          setTournaments(data);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load tournaments");
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!token) {
      return;
    }
    listTeams(token)
      .then((data) => {
        setTeams(data);
      })
      .catch(() => {
        // Keep page usable even if team load fails.
      });
  }, [token]);

  const teamOptions = useMemo(() => {
    return teams.map((team) => ({ value: team._id, label: `${team.name} (${team.mode})` }));
  }, [teams]);

  async function handleRegister(tournamentId: string) {
    if (!token) {
      setError("Please log in to register.");
      return;
    }

    const teamId = selectedTeam[tournamentId];
    if (!teamId) {
      setError("Select a team before registering.");
      return;
    }

    setRegisteringId(tournamentId);
    setError(null);
    try {
      await registerTournamentTeam(tournamentId, teamId, token);
      const updated = await listTournaments();
      setTournaments(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setRegisteringId(null);
    }
  }

  return (
    <main className="arena-grid min-h-screen px-6 py-12">
      <div className="mx-auto w-full max-w-6xl space-y-10">
        <section className="rounded-[2.5rem] border border-white/10 bg-slate-950/70 p-8">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div>
              <div className="text-xs uppercase tracking-[0.4em] text-neon-cyan">Tournament Hub</div>
              <h1 className="mt-3 text-3xl font-semibold text-white md:text-4xl">
                Brackets, battles, and live progression.
              </h1>
              <p className="mt-3 max-w-2xl text-sm text-slate-300">
                Register your team, follow the bracket, and jump into live matches as soon as the
                timer starts.
              </p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-slate-950/80 px-6 py-4 text-xs uppercase tracking-[0.3em] text-slate-400">
              {tournaments.length} tournaments listed
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-6">
            <div className="text-xs uppercase tracking-[0.4em] text-slate-400">Registration</div>
            <h2 className="mt-3 text-2xl font-semibold text-white">Pick a team and join a bracket.</h2>
            <p className="mt-2 text-sm text-slate-300">
              Teams are required for registration. Team management is coming next.
            </p>
            <div className="mt-6 rounded-2xl border border-white/10 bg-slate-900/60 p-4 text-sm text-slate-300">
              {token ? (
                teamOptions.length ? (
                  <div>{teamOptions.length} teams detected in your roster.</div>
                ) : (
                  <div>No teams yet. Create a team from the API for now.</div>
                )
              ) : (
                <div>Login to register for tournaments.</div>
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-slate-950/80 via-slate-900/70 to-slate-950/80 p-6">
            <div className="text-xs uppercase tracking-[0.4em] text-neon-lime">Live Status</div>
            <div className="mt-4 grid gap-3 text-sm text-slate-300">
              <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
                <div className="text-slate-400">Open registrations</div>
                <div className="mt-2 text-lg text-white">
                  {tournaments.filter((item) => item.status === "open").length}
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
                <div className="text-slate-400">Live brackets</div>
                <div className="mt-2 text-lg text-white">
                  {tournaments.filter((item) => item.status === "in_progress").length}
                </div>
              </div>
            </div>
          </div>
        </section>

        {error ? <p className="text-sm text-neon-pink">{error}</p> : null}
        {loading ? <p className="text-sm text-slate-400">Loading tournaments...</p> : null}

        <section className="grid gap-6 lg:grid-cols-2">
          {tournaments.map((tournament) => (
            <div
              key={tournament._id}
              className="rounded-3xl border border-white/10 bg-slate-950/70 p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className={`text-xs uppercase tracking-[0.4em] ${statusTone[tournament.status]}`}>
                    {tournament.status.replace("_", " ")}
                  </div>
                  <h3 className="mt-3 text-2xl font-semibold text-white">{tournament.name}</h3>
                  <div className="mt-2 text-sm text-slate-300">
                    Mode: {tournament.mode.toUpperCase()} | Teams: {tournament.teams.length} | Rounds: {tournament.rounds}
                  </div>
                </div>
                <Button size="sm" variant="outline" asChild>
                  <Link href={`/tournaments/${tournament._id}`}>View bracket</Link>
                </Button>
              </div>

              <div className="mt-6 grid gap-3 lg:grid-cols-[1fr_auto]">
                <select
                  value={selectedTeam[tournament._id] ?? ""}
                  onChange={(event) =>
                    setSelectedTeam((prev) => ({ ...prev, [tournament._id]: event.target.value }))
                  }
                  className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-slate-200"
                  disabled={!token || teamOptions.length === 0}
                >
                  <option value="">Select team</option>
                  {teamOptions.map((team) => (
                    <option key={team.value} value={team.value}>
                      {team.label}
                    </option>
                  ))}
                </select>
                <Button
                  size="sm"
                  onClick={() => void handleRegister(tournament._id)}
                  disabled={!token || teamOptions.length === 0 || registeringId === tournament._id}
                >
                  {registeringId === tournament._id ? "Registering" : "Register"}
                </Button>
              </div>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
