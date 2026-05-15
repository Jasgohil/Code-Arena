"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listUsers = listUsers;
exports.setUserBan = setUserBan;
exports.setTournamentStatus = setTournamentStatus;
exports.createQuestion = createQuestion;
exports.listTournaments = listTournaments;
const zod_1 = require("zod");
const Tournament_1 = require("../models/Tournament");
const Question_1 = require("../models/Question");
const User_1 = require("../models/User");
async function listUsers(_req, res) {
    const users = await User_1.User.find().select("username email rank wins losses role isBanned");
    return res.json(users);
}
const banSchema = zod_1.z.object({
    isBanned: zod_1.z.boolean()
});
async function setUserBan(req, res) {
    const parsed = banSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ message: "Invalid ban payload" });
    }
    const user = await User_1.User.findByIdAndUpdate(req.params.userId, { isBanned: parsed.data.isBanned }, { new: true }).select("username email role isBanned");
    if (!user) {
        return res.status(404).json({ message: "User not found" });
    }
    return res.json(user);
}
const tournamentStatusSchema = zod_1.z.object({
    status: zod_1.z.enum(["draft", "open", "in_progress", "completed"])
});
async function setTournamentStatus(req, res) {
    const parsed = tournamentStatusSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ message: "Invalid status payload" });
    }
    const tournament = await Tournament_1.Tournament.findByIdAndUpdate(req.params.tournamentId, { status: parsed.data.status }, { new: true });
    if (!tournament) {
        return res.status(404).json({ message: "Tournament not found" });
    }
    return res.json(tournament);
}
const questionSchema = zod_1.z.object({
    title: zod_1.z.string().min(3),
    description: zod_1.z.string().min(10),
    difficulty: zod_1.z.enum(["easy", "medium", "hard"]),
    languages: zod_1.z.array(zod_1.z.string()).min(1),
    testCases: zod_1.z.array(zod_1.z.object({ input: zod_1.z.string(), output: zod_1.z.string() })).min(1)
});
async function createQuestion(req, res) {
    const parsed = questionSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ message: "Invalid question payload" });
    }
    const question = await Question_1.Question.create(parsed.data);
    return res.status(201).json(question);
}
async function listTournaments(_req, res) {
    const tournaments = await Tournament_1.Tournament.find().sort({ createdAt: -1 });
    return res.json(tournaments);
}
