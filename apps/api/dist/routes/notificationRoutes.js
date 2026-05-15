"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const notificationController_1 = require("../controllers/notificationController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.get("/", auth_1.requireAuth, notificationController_1.listNotifications);
router.post("/read", auth_1.requireAuth, notificationController_1.markNotificationRead);
exports.default = router;
