"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import {
  createMatch,
  createQuestion,
  fetchAdminQuestions,
  fetchAdminTeams,
  fetchAdminTournaments,
  fetchAdminUsers,
  setTournamentStatus,
  setUserBan,
  type AdminQuestion,
  type AdminTeam,
  type AdminTournament,
  type AdminUser
} from "@/services/admin";

const statusOptions: AdminTournament["status"][] = ["draft", "open", "in_progress", "completed"];

export function AdminDashboard() {
  const { token } = useAuth();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [tournaments, setTournaments] = useState<AdminTournament[]>([]);
  const [questions, setQuestions] = useState<AdminQuestion[]>([]);
  const [teams, setTeams] = useState<AdminTeam[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [questionTitle, setQuestionTitle] = useState("");
  const [questionDescription, setQuestionDescription] = useState("");
  const [questionLanguages, setQuestionLanguages] = useState("");
  const [questionDifficulty, setQuestionDifficulty] = useState("medium");
  const [questionInput, setQuestionInput] = useState("");
  const [questionOutput, setQuestionOutput] = useState("");
  const [matchTournamentId, setMatchTournamentId] = useState("");
  const [matchTeamAId, setMatchTeamAId] = useState("");
  const [matchTeamBId, setMatchTeamBId] = useState("");
  const [matchQuestionId, setMatchQuestionId] = useState("");
  const [matchRound, setMatchRound] = useState("1");

  useEffect(() => {
    if (!token) {
      return;
    }
    void handleLoad();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const statusSummary = useMemo(() => {
    return statusOptions.reduce<Record<string, number>>((acc, status) => {
      acc[status] = tournaments.filter((tournament) => tournament.status === status).length;
      return acc;
    }, {});
  }, [tournaments]);

  async function handleLoad() {
    setLoading(true);
    setError(null);
    try {
      const [usersData, tournamentsData, questionsData, teamsData] = await Promise.all([
        fetchAdminUsers(token),
        fetchAdminTournaments(token),
        fetchAdminQuestions(token),
        fetchAdminTeams(token)
      ]);
      setUsers(usersData);
      setTournaments(tournamentsData);
      setQuestions(questionsData);
      setTeams(teamsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load admin data");
    } finally {
      setLoading(false);
    }
  }

  async function handleBanToggle(user: AdminUser) {
    setLoading(true);
    setError(null);
    try {
      const updated = await setUserBan(user._id, !user.isBanned, token);
      setUsers((prev) => prev.map((item) => (item._id === updated._id ? updated : item)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update user");
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusChange(tournamentId: string, status: AdminTournament["status"]) {
    setLoading(true);
    setError(null);
    try {
      const updated = await setTournamentStatus(tournamentId, status, token);
      setTournaments((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update tournament");
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveQuestion() {
    setLoading(true);
    setError(null);
    try {
      const created = await createQuestion(
        {
          title: questionTitle,
          description: questionDescription,
          difficulty: questionDifficulty as "easy" | "medium" | "hard",
          languages: questionLanguages
            .split(",")
            .map((value) => value.trim())
            .filter(Boolean),
          testCases: [{ input: questionInput, output: questionOutput }]
        },
        token
      );
      setQuestions((prev) => [created, ...prev]);
      setQuestionTitle("");
      setQuestionDescription("");
      setQuestionLanguages("");
      setQuestionInput("");
      setQuestionOutput("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save question");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateMatch() {
    if (!matchTournamentId || !matchTeamAId || !matchTeamBId || !matchQuestionId) {
      setError("Select tournament, teams, and question.");
      return;
    }
    if (matchTeamAId === matchTeamBId) {
      setError("Teams must be different.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await createMatch(
        {
          tournamentId: matchTournamentId,
          teamAId: matchTeamAId,
          teamBId: matchTeamBId,
          questionId: matchQuestionId,
          round: Number(matchRound) || 1
        },
        token
      );
      setMatchTeamAId("");
      setMatchTeamBId("");
      setMatchQuestionId("");
      setMatchRound("1");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create match");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-white/10 bg-slate-950/70 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-[0.4em] text-neon-cyan">Admin Control</div>
            <h2 className="mt-2 text-2xl font-semibold text-white">Control plane connected</h2>
          </div>
          <Button size="sm" onClick={handleLoad} disabled={!token || loading}>
            {loading ? "Loading" : "Refresh"}
          </Button>
        </div>
        {error ? <p className="mt-4 text-sm text-neon-pink">{error}</p> : null}
      </section>

      <section className="rounded-3xl border border-white/10 bg-slate-950/70 p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-[0.4em] text-neon-cyan">Tournament Control</div>
            <h2 className="mt-2 text-2xl font-semibold text-white">Manage live brackets</h2>
          </div>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-4">
          {statusOptions.map((status) => (
            <div key={status} className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
              <div className="text-xs uppercase tracking-[0.3em] text-slate-400">{status}</div>
              <div className="mt-3 text-sm text-slate-200">{statusSummary[status] ?? 0} tournaments</div>
            </div>
          ))}
        </div>
        <div className="mt-6 space-y-3">
          {tournaments.map((tournament) => (
            <div
              key={tournament._id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-slate-900/70 p-4"
            >
              <div>
                <div className="text-sm font-semibold text-white">{tournament.name}</div>
                <div className="text-xs text-slate-400">Mode: {tournament.mode}</div>
              </div>
              <select
                className="rounded-full border border-white/10 bg-slate-950/80 px-4 py-2 text-xs text-slate-200"
                value={tournament.status}
                onChange={(event) => handleStatusChange(tournament._id, event.target.value as AdminTournament["status"])}
              >
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-6">
          <div className="text-xs uppercase tracking-[0.4em] text-neon-pink">Question Intake</div>
          <h2 className="mt-2 text-xl font-semibold text-white">Upload coding problem</h2>
          <div className="mt-6 grid gap-4">
            <input
              className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-200"
              placeholder="Problem title"
              value={questionTitle}
              onChange={(event) => setQuestionTitle(event.target.value)}
            />
            <textarea
              className="min-h-[160px] rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-200"
              placeholder="Problem description"
              value={questionDescription}
              onChange={(event) => setQuestionDescription(event.target.value)}
            />
            <div className="grid gap-3 md:grid-cols-2">
              <input
                className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-200"
                placeholder="Language tags (comma separated)"
                value={questionLanguages}
                onChange={(event) => setQuestionLanguages(event.target.value)}
              />
              <select
                className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-200"
                value={questionDifficulty}
                onChange={(event) => setQuestionDifficulty(event.target.value)}
              >
                <option value="easy">easy</option>
                <option value="medium">medium</option>
                <option value="hard">hard</option>
              </select>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <input
                className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-200"
                placeholder="Sample input"
                value={questionInput}
                onChange={(event) => setQuestionInput(event.target.value)}
              />
              <input
                className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-200"
                placeholder="Sample output"
                value={questionOutput}
                onChange={(event) => setQuestionOutput(event.target.value)}
              />
            </div>
            <Button variant="outline" size="sm" onClick={handleSaveQuestion} disabled={loading || !token}>
              {loading ? "Saving" : "Save Question"}
            </Button>
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-6">
          <div className="text-xs uppercase tracking-[0.4em] text-neon-lime">Moderation</div>
          <h2 className="mt-2 text-xl font-semibold text-white">User control panel</h2>
          <div className="mt-6 space-y-4 text-sm text-slate-200">
            {users.map((user) => (
              <div
                key={user._id}
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-900/70 p-4"
              >
                <div>
                  <div className="font-semibold text-white">{user.username}</div>
                  <div className="text-xs text-slate-400">Rank: {user.rank}</div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleBanToggle(user)}
                  disabled={loading}
                >
                  {user.isBanned ? "Unban" : "Ban"}
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-6">
          <div className="text-xs uppercase tracking-[0.4em] text-neon-cyan">Question Bank</div>
          <h2 className="mt-2 text-xl font-semibold text-white">Latest problem sets</h2>
          <div className="mt-6 space-y-3 text-sm text-slate-200">
            {questions.length === 0 ? (
              <div className="text-slate-400">No questions yet.</div>
            ) : (
              questions.map((question) => (
                <div key={question._id} className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
                  <div className="text-white">{question.title}</div>
                  <div className="mt-1 text-xs text-slate-400">
                    {question.difficulty.toUpperCase()} · {question.languages.join(", ")}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-6">
          <div className="text-xs uppercase tracking-[0.4em] text-neon-pink">Match Builder</div>
          <h2 className="mt-2 text-xl font-semibold text-white">Create a live match</h2>
          <div className="mt-6 grid gap-4">
            <select
              className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-200"
              value={matchTournamentId}
              onChange={(event) => setMatchTournamentId(event.target.value)}
            >
              <option value="">Select tournament</option>
              {tournaments.map((tournament) => (
                <option key={tournament._id} value={tournament._id}>
                  {tournament.name}
                </option>
              ))}
            </select>
            <select
              className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-200"
              value={matchTeamAId}
              onChange={(event) => setMatchTeamAId(event.target.value)}
            >
              <option value="">Select team A</option>
              {teams.map((team) => (
                <option key={team._id} value={team._id}>
                  {team.name} ({team.mode})
                </option>
              ))}
            </select>
            <select
              className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-200"
              value={matchTeamBId}
              onChange={(event) => setMatchTeamBId(event.target.value)}
            >
              <option value="">Select team B</option>
              {teams.map((team) => (
                <option key={team._id} value={team._id}>
                  {team.name} ({team.mode})
                </option>
              ))}
            </select>
            <select
              className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-200"
              value={matchQuestionId}
              onChange={(event) => setMatchQuestionId(event.target.value)}
            >
              <option value="">Select question</option>
              {questions.map((question) => (
                <option key={question._id} value={question._id}>
                  {question.title}
                </option>
              ))}
            </select>
            <input
              className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-200"
              placeholder="Round (default 1)"
              value={matchRound}
              onChange={(event) => setMatchRound(event.target.value)}
            />
            <Button size="sm" onClick={() => void handleCreateMatch()} disabled={loading || !token}>
              {loading ? "Creating" : "Create match"}
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
