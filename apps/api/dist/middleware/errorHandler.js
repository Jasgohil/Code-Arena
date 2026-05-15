"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notFound = notFound;
exports.errorHandler = errorHandler;
function notFound(_req, res) {
    res.status(404).json({ message: "Route not found" });
}
function errorHandler(err, _req, res, _next) {
    const status = 500;
    res.status(status).json({
        message: err.message || "Unexpected server error"
    });
}
