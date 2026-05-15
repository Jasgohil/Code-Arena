"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createTournament = createTournament;
exports.listTournaments = listTournaments;
exports.registerTeam = registerTeam;
exports.generateBracketForTournament = generateBracketForTournament;
exports.advanceTournament = advanceTournament;
const zod_1 = require("zod");
const mongoose_1 = __importDefault(require("mongoose"));
const Tournament_1 = require("../models/Tournament");
const Team_1 = require("../models/Team");
const bracketService_1 = require("../services/bracketService");
const tournamentSchema = zod_1.z.object({
    name: zod_1.z.string().min(3),
    mode: zod_1.z.enum(["solo", "duo"]),
    startsAt: zod_1.z.string().optional()
});
async function createTournament(req, res) {
    const parsed = tournamentSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ message: "Invalid tournament payload" });
    }
    const tournament = await Tournament_1.Tournament.create({
        name: parsed.data.name,
        mode: parsed.data.mode,
        startsAt: parsed.data.startsAt ? new Date(parsed.data.startsAt) : undefined
    });
    return res.status(201).json(tournament);
}
async function listTournaments(_req, res) {
    const tournaments = await Tournament_1.Tournament.find().sort({ createdAt: -1 });
    return res.json(tournaments);
}
const registerSchema = zod_1.z.object({
    teamId: zod_1.z.string()
});
async function registerTeam(req, res) {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ message: "Invalid registration payload" });
    }
    const tournament = await Tournament_1.Tournament.findById(req.params.tournamentId);
    if (!tournament) {
        return res.status(404).json({ message: "Tournament not found" });
    }
    if (tournament.status === "completed" || tournament.status === "in_progress") {
        return res.status(400).json({ message: "Tournament is not open for registration" });
    }
    const team = await Team_1.Team.findById(parsed.data.teamId);
    if (!team) {
        return res.status(404).json({ message: "Team not found" });
    }
    if (team.mode !== tournament.mode) {
        return res.status(400).json({ message: "Team mode does not match tournament mode" });
    }
    if (tournament.teams.some((id) => id.toString() === team.id)) {
        return res.status(409).json({ message: "Team already registered" });
    }
    if (tournament.teams.length >= 8) {
        return res.status(400).json({ message: "Tournament is full" });
    }
    tournament.teams.push(new mongoose_1.default.Types.ObjectId(team.id));
    tournament.status = "open";
    await tournament.save();
    return res.json(tournament);
}
const bracketSchema = zod_1.z.object({
    questionIds: zod_1.z.array(zod_1.z.string()).min(1),
    seed: zod_1.z.number().int().optional()
});
async function generateBracketForTournament(req, res) {
    const parsed = bracketSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ message: "Invalid bracket payload" });
    }
    const tournament = await Tournament_1.Tournament.findById(req.params.tournamentId);
    if (!tournament) {
        return res.status(404).json({ message: "Tournament not found" });
    }
    if (tournament.teams.length < 2) {
        return res.status(400).json({ message: "Not enough teams to generate bracket" });
    }
    const matches = await (0, bracketService_1.generateInitialBracket)({
        tournamentId: tournament.id,
        teamIds: tournament.teams,
        questionIds: parsed.data.questionIds.map((id) => new mongoose_1.default.Types.ObjectId(id)),
        seed: parsed.data.seed
    });
    return res.status(201).json(matches);
}
const advanceSchema = zod_1.z.object({
    questionIds: zod_1.z.array(zod_1.z.string()).min(1)
});
async function advanceTournament(req, res) {
    const parsed = advanceSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ message: "Invalid advance payload" });
    }
    const matches = await (0, bracketService_1.advanceTournamentRound)({
        tournamentId: req.params.tournamentId,
        questionIds: parsed.data.questionIds.map((id) => new mongoose_1.default.Types.ObjectId(id))
    });
    return res.json(matches);
}
