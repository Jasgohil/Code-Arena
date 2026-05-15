export type Tournament = {
    _id: string;
    name: string;
    mode: "solo" | "duo";
    status: "draft" | "open" | "in_progress" | "completed";
    teams: string[];
    rounds: number;
    startsAt?: string;
};

export type TournamentMatch = {
    _id: string;
    round: number;
    status: "pending" | "live" | "completed";
    teamA: { _id: string; name: string };
    teamB: { _id: string; name: string };
};

const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

async function request<T>(path: string, options: RequestInit, token?: string) {
    const response = await fetch(`${baseUrl}${path}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...(options.headers ?? {})
        }
    });

    if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Request failed");
    }
    return (await response.json()) as T;
}

export function listTournaments() {
    return request<Tournament[]>("/api/tournaments", { method: "GET" });
}

export function registerTournamentTeam(tournamentId: string, teamId: string, token: string) {
    return request<Tournament>(
        `/api/tournaments/${tournamentId}/register`,
        { method: "POST", body: JSON.stringify({ teamId }) },
        token
    );
}

export function listTournamentMatches(tournamentId: string, token: string) {
    return request<TournamentMatch[]>(
        `/api/tournaments/${tournamentId}/matches`,
        { method: "GET" },
        token
    );
}
