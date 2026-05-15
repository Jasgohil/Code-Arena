"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAdmin = requireAdmin;
const User_1 = require("../models/User");
async function requireAdmin(req, res, next) {
    if (!req.userId) {
        return res.status(401).json({ message: "Unauthorized" });
    }
    const user = await User_1.User.findById(req.userId).select("role isBanned");
    if (!user) {
        return res.status(401).json({ message: "Unauthorized" });
    }
    if (user.isBanned) {
        return res.status(403).json({ message: "Account is banned" });
    }
    if (user.role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
    }
    return next();
}
