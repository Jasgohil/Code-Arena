"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerSocketHandlers = registerSocketHandlers;
const User_1 = require("../models/User");
const onlineUsers = new Map();
const matchTimers = new Map();
function registerSocketHandlers(io) {
    io.on("connection", (socket) => {
        socket.on("presence:join", async (userId) => {
            if (!userId) {
                return;
            }
            onlineUsers.set(userId, socket.id);
            socket.join(`user:${userId}`);
            const user = await User_1.User.findById(userId).select("friends");
            if (!user) {
                return;
            }
            user.friends.forEach((friendId) => {
                io.to(`user:${friendId.toString()}`).emit("presence:update", {
                    userId,
                    status: "online"
                });
            });
        });
        socket.on("tournament:join", (tournamentId) => {
            socket.join(`tournament:${tournamentId}`);
        });
        socket.on("match:join", (matchId) => {
            socket.join(`match:${matchId}`);
        });
        socket.on("match:timer:start", ({ matchId, durationMs }) => {
            if (!matchId || !durationMs) {
                return;
            }
            const existing = matchTimers.get(matchId);
            if (existing) {
                clearInterval(existing);
            }
            const endsAt = Date.now() + durationMs;
            io.to(`match:${matchId}`).emit("match:timer", { matchId, endsAt });
            const interval = setInterval(() => {
                const remainingMs = endsAt - Date.now();
                if (remainingMs <= 0) {
                    clearInterval(interval);
                    matchTimers.delete(matchId);
                    io.to(`match:${matchId}`).emit("match:timer:end", { matchId });
                    return;
                }
                io.to(`match:${matchId}`).emit("match:timer:tick", { matchId, remainingMs });
            }, 1000);
            matchTimers.set(matchId, interval);
        });
        socket.on("disconnect", async () => {
            const entry = Array.from(onlineUsers.entries()).find(([, id]) => id === socket.id);
            if (entry) {
                const [userId] = entry;
                onlineUsers.delete(userId);
                const user = await User_1.User.findById(userId).select("friends");
                if (user) {
                    user.friends.forEach((friendId) => {
                        io.to(`user:${friendId.toString()}`).emit("presence:update", {
                            userId,
                            status: "offline"
                        });
                    });
                }
            }
            socket.removeAllListeners();
        });
    });
}
