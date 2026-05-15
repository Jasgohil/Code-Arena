"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const http_1 = __importDefault(require("http"));
const socket_io_1 = require("socket.io");
const app_1 = require("./app");
const db_1 = require("./config/db");
const env_1 = require("./config/env");
const sockets_1 = require("./sockets");
const socketStore_1 = require("./sockets/socketStore");
async function bootstrap() {
    await (0, db_1.connectDatabase)();
    const app = (0, app_1.createApp)();
    const server = http_1.default.createServer(app);
    const io = new socket_io_1.Server(server, {
        cors: {
            origin: "*",
            methods: ["GET", "POST"]
        }
    });
    (0, socketStore_1.setSocketServer)(io);
    (0, sockets_1.registerSocketHandlers)(io);
    server.listen(Number(env_1.env.PORT), () => {
        // eslint-disable-next-line no-console
        console.log(`API listening on port ${env_1.env.PORT}`);
    });
}
bootstrap().catch((error) => {
    // eslint-disable-next-line no-console
    console.error("Failed to start server", error);
    process.exit(1);
});
