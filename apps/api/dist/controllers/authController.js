"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.signup = signup;
exports.login = login;
const zod_1 = require("zod");
const User_1 = require("../models/User");
const jwt_1 = require("../utils/jwt");
const signupSchema = zod_1.z.object({
    username: zod_1.z.string().min(3),
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(8)
});
const loginSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(8)
});
async function signup(req, res) {
    const parsed = signupSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ message: "Invalid signup data" });
    }
    const existing = await User_1.User.findOne({
        $or: [{ email: parsed.data.email }, { username: parsed.data.username }]
    });
    if (existing) {
        return res.status(409).json({ message: "User already exists" });
    }
    const user = await User_1.User.create(parsed.data);
    const token = (0, jwt_1.signAccessToken)(user.id);
    return res.status(201).json({
        token,
        user: {
            id: user.id,
            username: user.username,
            email: user.email,
            rank: user.rank,
            wins: user.wins,
            losses: user.losses,
            role: user.role
        }
    });
}
async function login(req, res) {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ message: "Invalid login data" });
    }
    const user = await User_1.User.findOne({ email: parsed.data.email });
    if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
    }
    if (user.isBanned) {
        return res.status(403).json({ message: "Account is banned" });
    }
    const isValid = await user.comparePassword(parsed.data.password);
    if (!isValid) {
        return res.status(401).json({ message: "Invalid credentials" });
    }
    const token = (0, jwt_1.signAccessToken)(user.id);
    return res.json({
        token,
        user: {
            id: user.id,
            username: user.username,
            email: user.email,
            rank: user.rank,
            wins: user.wins,
            losses: user.losses,
            role: user.role
        }
    });
}
