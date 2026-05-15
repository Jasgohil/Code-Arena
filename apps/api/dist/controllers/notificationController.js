"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listNotifications = listNotifications;
exports.markNotificationRead = markNotificationRead;
const zod_1 = require("zod");
const Notification_1 = require("../models/Notification");
async function listNotifications(req, res) {
    const userId = req.userId;
    if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
    }
    const notifications = await Notification_1.Notification.find({ user: userId })
        .sort({ createdAt: -1 })
        .limit(50);
    return res.json(notifications);
}
const markSchema = zod_1.z.object({
    notificationId: zod_1.z.string()
});
async function markNotificationRead(req, res) {
    const parsed = markSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ message: "Invalid notification payload" });
    }
    const userId = req.userId;
    if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
    }
    const notification = await Notification_1.Notification.findOneAndUpdate({ _id: parsed.data.notificationId, user: userId }, { read: true }, { new: true });
    if (!notification) {
        return res.status(404).json({ message: "Notification not found" });
    }
    return res.json(notification);
}
