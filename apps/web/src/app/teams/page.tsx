"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { RequireAuth } from "@/components/auth/require-auth";
import { useAuth } from "@/hooks/useAuth";
import { createTeam, listTeams, type Team } from "@/services/teams";

export default function TeamsPage() {
  const { token, user } = useAuth();
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [mode, setMode] = useState<"solo" | "duo">("solo");
  const [memberIds, setMemberIds] = useState("");

  useEffect(() => {
    if (!token) {
      return;
    }
    void loadTeams();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const memberPreview = useMemo(() => {
    const ids = memberIds
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);
    return Array.from(new Set(ids));
  }, [memberIds]);

  async function loadTeams() {
    if (!token) {
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await listTeams(token);
      setTeams(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load teams");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate() {
    if (!token) {
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await createTeam(
        {
          name,
          mode,
          members: memberPreview.length ? memberPreview : undefined
        },
        token
      );
      setName("");
      setMemberIds("");
      await loadTeams();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create team");
    } finally {
      setLoading(false);
    }
  }

  return (
    <RequireAuth>
      <main className="arena-grid min-h-screen px-6 py-12">
        <div className="mx-auto w-full max-w-6xl space-y-8">
          <section className="rounded-[2.5rem] border border-white/10 bg-slate-950/70 p-8">
            <div className="flex flex-wrap items-center justify-between gap-6">
              <div>
                <div className="text-xs uppercase tracking-[0.4em] text-neon-cyan">Team Control</div>
                <h1 className="mt-3 text-3xl font-semibold text-white md:text-4xl">
                  Squad up for the bracket.
                </h1>
                <p className="mt-2 text-sm text-slate-300">
                  Create solo or duo teams before registering for tournaments.
                </p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-slate-950/80 px-6 py-4 text-xs uppercase tracking-[0.3em] text-slate-400">
                {teams.length} teams
              </div>
            </div>
          </section>

          <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-6">
              <div className="text-xs uppercase tracking-[0.4em] text-slate-400">Create Team</div>
              <div className="mt-4 space-y-4">
                <input
                  className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-200"
                  placeholder="Team name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
                <div className="flex flex-wrap gap-3">
                  <Button
                    size="sm"
                    variant={mode === "solo" ? "default" : "outline"}
                    onClick={() => setMode("solo")}
                  >
                    Solo
                  </Button>
                  <Button
                    size="sm"
                    variant={mode === "duo" ? "default" : "outline"}
                    onClick={() => setMode("duo")}
                  >
                    Duo
                  </Button>
                </div>
                <input
                  className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-200"
                  placeholder="Member IDs (comma-separated, optional)"
                  value={memberIds}
                  onChange={(event) => setMemberIds(event.target.value)}
                />
                <p className="text-xs text-slate-400">
                  Your user ID ({user?.id}) is automatically included.
                </p>
                <Button size="sm" onClick={() => void handleCreate()} disabled={!name || loading}>
                  {loading ? "Creating" : "Create team"}
                </Button>
              </div>
              {error ? <p className="mt-4 text-sm text-neon-pink">{error}</p> : null}
            </div>

            <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-6">
              <div className="text-xs uppercase tracking-[0.4em] text-neon-lime">Roster</div>
              <div className="mt-4 space-y-3 text-sm text-slate-300">
                {teams.length === 0 ? (
                  <div>No teams yet.</div>
                ) : (
                  teams.map((team) => (
                    <div key={team._id} className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
                      <div className="text-white">{team.name}</div>
                      <div className="text-xs text-slate-400">Mode: {team.mode}</div>
                      <div className="mt-2 text-xs text-slate-400">
                        Members: {team.members.length}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>
        </div>
      </main>
    </RequireAuth>
  );
}
