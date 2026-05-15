"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.submitCode = submitCode;
exports.startMatch = startMatch;
exports.evaluateMatch = evaluateMatch;
const zod_1 = require("zod");
const Match_1 = require("../models/Match");
const Submission_1 = require("../models/Submission");
const Result_1 = require("../models/Result");
const aiJudgeService_1 = require("../services/aiJudgeService");
const socketStore_1 = require("../sockets/socketStore");
const submitSchema = zod_1.z.object({
    matchId: zod_1.z.string(),
    teamId: zod_1.z.string(),
    language: zod_1.z.string(),
    code: zod_1.z.string().min(1)
});
async function submitCode(req, res) {
    const parsed = submitSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ message: "Invalid submission data" });
    }
    const submission = await Submission_1.Submission.create(parsed.data);
    const io = (0, socketStore_1.getSocketServer)();
    io.to(`match:${parsed.data.matchId}`).emit("match:submission", submission);
    return res.status(201).json(submission);
}
const startSchema = zod_1.z.object({
    durationMs: zod_1.z.number().int().min(60000).max(30 * 60000).optional()
});
async function startMatch(req, res) {
    const parsed = startSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ message: "Invalid start payload" });
    }
    const match = await Match_1.Match.findById(req.params.matchId);
    if (!match) {
        return res.status(404).json({ message: "Match not found" });
    }
    const durationMs = parsed.data.durationMs ?? 5 * 60000;
    const startsAt = new Date();
    const endsAt = new Date(startsAt.getTime() + durationMs);
    match.status = "live";
    match.startsAt = startsAt;
    match.endsAt = endsAt;
    await match.save();
    const io = (0, socketStore_1.getSocketServer)();
    io.to(`match:${match.id}`).emit("match:started", {
        matchId: match.id,
        startsAt,
        endsAt
    });
    return res.json(match);
}
async function evaluateMatch(req, res) {
    const { matchId } = req.params;
    const match = await Match_1.Match.findById(matchId);
    if (!match) {
        return res.status(404).json({ message: "Match not found" });
    }
    const [teamASub, teamBSub] = await Promise.all([
        Submission_1.Submission.findOne({ match: matchId, team: match.teamA }).sort({ createdAt: -1 }),
        Submission_1.Submission.findOne({ match: matchId, team: match.teamB }).sort({ createdAt: -1 })
    ]);
    if (!teamASub || !teamBSub) {
        return res.status(400).json({ message: "Both submissions are required" });
    }
    const result = await (0, aiJudgeService_1.runAiJudge)(teamASub.code, teamBSub.code, teamASub.language);
    const winnerTeam = result.winner === "teamA" ? match.teamA : result.winner === "teamB" ? match.teamB : null;
    if (winnerTeam) {
        match.winner = winnerTeam;
        match.status = "completed";
        await match.save();
    }
    const stored = await Result_1.Result.create({
        match: match.id,
        winner: winnerTeam ?? match.teamA,
        report: result.explanation,
        scores: [
            { team: match.teamA, score: result.scores.teamA },
            { team: match.teamB, score: result.scores.teamB }
        ]
    });
    const io = (0, socketStore_1.getSocketServer)();
    io.to(`match:${match.id}`).emit("match:completed", { matchId: match.id, result: stored });
    return res.json({ result: stored, ai: result });
}
