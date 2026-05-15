"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendFriendRequest = sendFriendRequest;
exports.acceptFriendRequest = acceptFriendRequest;
exports.rejectFriendRequest = rejectFriendRequest;
exports.removeFriend = removeFriend;
exports.listFriends = listFriends;
exports.listFriendRequests = listFriendRequests;
const zod_1 = require("zod");
const FriendRequest_1 = require("../models/FriendRequest");
const User_1 = require("../models/User");
const Notification_1 = require("../models/Notification");
const socketStore_1 = require("../sockets/socketStore");
const requestSchema = zod_1.z.object({
    toUserId: zod_1.z.string()
});
async function sendFriendRequest(req, res) {
    const parsed = requestSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ message: "Invalid friend request payload" });
    }
    const fromUserId = req.userId;
    if (!fromUserId) {
        return res.status(401).json({ message: "Unauthorized" });
    }
    if (fromUserId === parsed.data.toUserId) {
        return res.status(400).json({ message: "Cannot friend yourself" });
    }
    const [fromUser, toUser] = await Promise.all([
        User_1.User.findById(fromUserId),
        User_1.User.findById(parsed.data.toUserId)
    ]);
    if (!fromUser || !toUser) {
        return res.status(404).json({ message: "User not found" });
    }
    if (fromUser.friends.some((id) => id.toString() === toUser.id)) {
        return res.status(409).json({ message: "Already friends" });
    }
    const existing = await FriendRequest_1.FriendRequest.findOne({
        $or: [
            { from: fromUser.id, to: toUser.id, status: "pending" },
            { from: toUser.id, to: fromUser.id, status: "pending" }
        ]
    });
    if (existing) {
        return res.status(409).json({ message: "Friend request already pending" });
    }
    const friendRequest = await FriendRequest_1.FriendRequest.create({
        from: fromUser.id,
        to: toUser.id
    });
    const notification = await Notification_1.Notification.create({
        user: toUser.id,
        type: "friend_request",
        message: `${fromUser.username} sent you a friend request.`
    });
    const io = (0, socketStore_1.getSocketServer)();
    io.to(`user:${toUser.id}`).emit("notification:new", notification);
    io.to(`user:${toUser.id}`).emit("friend:request", friendRequest);
    return res.status(201).json(friendRequest);
}
const respondSchema = zod_1.z.object({
    requestId: zod_1.z.string()
});
async function acceptFriendRequest(req, res) {
    const parsed = respondSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ message: "Invalid request payload" });
    }
    const userId = req.userId;
    if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
    }
    const friendRequest = await FriendRequest_1.FriendRequest.findById(parsed.data.requestId);
    if (!friendRequest || friendRequest.status !== "pending") {
        return res.status(404).json({ message: "Friend request not found" });
    }
    if (friendRequest.to.toString() !== userId) {
        return res.status(403).json({ message: "Not allowed to accept" });
    }
    friendRequest.status = "accepted";
    await friendRequest.save();
    await Promise.all([
        User_1.User.findByIdAndUpdate(friendRequest.from, { $addToSet: { friends: friendRequest.to } }),
        User_1.User.findByIdAndUpdate(friendRequest.to, { $addToSet: { friends: friendRequest.from } })
    ]);
    const notification = await Notification_1.Notification.create({
        user: friendRequest.from,
        type: "friend_accept",
        message: "Your friend request was accepted."
    });
    const io = (0, socketStore_1.getSocketServer)();
    io.to(`user:${friendRequest.from}`).emit("notification:new", notification);
    io.to(`user:${friendRequest.from}`).emit("friend:accepted", friendRequest);
    return res.json(friendRequest);
}
async function rejectFriendRequest(req, res) {
    const parsed = respondSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ message: "Invalid request payload" });
    }
    const userId = req.userId;
    if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
    }
    const friendRequest = await FriendRequest_1.FriendRequest.findById(parsed.data.requestId);
    if (!friendRequest || friendRequest.status !== "pending") {
        return res.status(404).json({ message: "Friend request not found" });
    }
    if (friendRequest.to.toString() !== userId) {
        return res.status(403).json({ message: "Not allowed to reject" });
    }
    friendRequest.status = "rejected";
    await friendRequest.save();
    return res.json(friendRequest);
}
const removeSchema = zod_1.z.object({
    friendId: zod_1.z.string()
});
async function removeFriend(req, res) {
    const parsed = removeSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ message: "Invalid removal payload" });
    }
    const userId = req.userId;
    if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
    }
    await Promise.all([
        User_1.User.findByIdAndUpdate(userId, { $pull: { friends: parsed.data.friendId } }),
        User_1.User.findByIdAndUpdate(parsed.data.friendId, { $pull: { friends: userId } })
    ]);
    const notification = await Notification_1.Notification.create({
        user: parsed.data.friendId,
        type: "friend_removed",
        message: "A friend removed you from their list."
    });
    const io = (0, socketStore_1.getSocketServer)();
    io.to(`user:${parsed.data.friendId}`).emit("notification:new", notification);
    io.to(`user:${parsed.data.friendId}`).emit("friend:removed", { userId });
    return res.json({ success: true });
}
async function listFriends(req, res) {
    const userId = req.userId;
    if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
    }
    const user = await User_1.User.findById(userId).populate("friends", "username email profileImage rank");
    if (!user) {
        return res.status(404).json({ message: "User not found" });
    }
    return res.json(user.friends);
}
async function listFriendRequests(req, res) {
    const userId = req.userId;
    if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
    }
    const requests = await FriendRequest_1.FriendRequest.find({ to: userId, status: "pending" })
        .populate("from", "username email profileImage")
        .sort({ createdAt: -1 });
    return res.json(requests);
}
