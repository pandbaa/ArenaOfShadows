import cors from "cors";
import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";
import { config } from "./config.js";
import { RoomManager } from "./rooms/room-manager.js";
import { registerGameHandlers } from "./socket/game.handlers.js";
import {
  handleDisconnect,
  registerRoomHandlers,
} from "./socket/room.handlers.js";
import type { GameServer } from "./socket/socket.types.js";

const app = express();
const httpServer = createServer(app);
const io: GameServer = new Server(httpServer, {
  cors: {
    origin: [config.clientOrigin, "https://pandbaa.github.io", "http://localhost:5173",
  "http://127.0.0.1:5173"],
    methods: ["GET", "POST"],
  },
});
const roomManager = new RoomManager();

app.disable("x-powered-by");
app.use(cors({ origin: config.clientOrigin }));
app.use(express.json({ limit: "20kb" }));

app.get("/health", (_request, response) => {
  response.json({ status: "ok", timestamp: Date.now() });
});

app.use(
  (
    error: unknown,
    _request: Request,
    response: Response,
    next: NextFunction,
  ) => {
    void next;
    console.error("Ошибка HTTP-запроса", error);
    response.status(500).json({
      error: { code: "INTERNAL_ERROR", message: "Внутренняя ошибка сервера" },
    });
  },
);

io.on("connection", (socket) => {
  console.info(`Подключился клиент ${socket.id}`);
  registerRoomHandlers(io, socket, roomManager);
  registerGameHandlers(io, socket, roomManager);

  socket.on("disconnect", () => {
    handleDisconnect(io, roomManager, socket.id);
  });
});

const cleanupTimer = setInterval(() => {
  const removedRooms = roomManager.cleanupExpiredRooms();
  for (const code of removedRooms) {
    io.to(code).emit("game:error", {
      code: "SESSION_EXPIRED",
      message: "Комната закрыта из-за долгого отсутствия игрока",
    });
    io.in(code).socketsLeave(code);
    console.info(`Удалена неактивная комната ${code}`);
  }
}, config.cleanupIntervalMs);
cleanupTimer.unref();

httpServer.listen(config.port, () => {
  console.info(`Сервер запущен на http://localhost:${config.port}`);
  console.info(`Разрешённый клиент: ${config.clientOrigin}`);
});

function shutdown(signal: string): void {
  console.info(`Получен ${signal}, сервер завершает работу`);
  clearInterval(cleanupTimer);
  io.close(() => {
    httpServer.close(() => process.exit(0));
  });
}

process.once("SIGINT", () => shutdown("SIGINT"));
process.once("SIGTERM", () => shutdown("SIGTERM"));
