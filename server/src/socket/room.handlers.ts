import { z } from "zod";
import type { Ack, ClientError, SessionData } from "../../../shared/protocol.js";
import { config } from "../config.js";
import { createGame } from "../game/game-engine.js";
import type { RoomManager } from "../rooms/room-manager.js";
import { RoomError, type GameRoom, type PlayerContext } from "../rooms/room.types.js";
import { sendGameState } from "./game.handlers.js";
import type { GameServer, GameSocket } from "./socket.types.js";

const playerNameSchema = z.string().trim().min(1).max(30);
const roomCodeSchema = z.string().trim().min(6).max(12);

const createRoomSchema = z.object({ playerName: playerNameSchema });
const joinRoomSchema = z.object({
  roomCode: roomCodeSchema,
  playerName: playerNameSchema,
});
const resumeSessionSchema = z.object({
  roomCode: roomCodeSchema,
  sessionToken: z.string().uuid(),
});

function errorResult(error: unknown): Ack<SessionData> {
  if (error instanceof RoomError) {
    return { ok: false, error: { code: error.code, message: error.message } };
  }

  console.error("Неожиданная ошибка комнаты", error);
  return {
    ok: false,
    error: { code: "INTERNAL_ERROR", message: "Внутренняя ошибка сервера" },
  };
}

function invalidPayload(message: string): Ack<SessionData> {
  return { ok: false, error: { code: "INVALID_PAYLOAD", message } };
}

async function attachSocket(
  socket: GameSocket,
  context: PlayerContext,
): Promise<void> {
  socket.data.roomCode = context.room.code;
  socket.data.playerId = context.player.playerId;
  await socket.join(context.room.code);
}

function emitRoom(io: GameServer, roomManager: RoomManager, room: GameRoom): void {
  io.to(room.code).emit("room:updated", roomManager.toClientRoom(room));
}

export function registerRoomHandlers(
  io: GameServer,
  socket: GameSocket,
  roomManager: RoomManager,
): void {
  socket.on("room:create", async (payload, callback) => {
    if (typeof callback !== "function") return;
    const parsed = createRoomSchema.safeParse(payload);
    if (!parsed.success) {
      callback(invalidPayload("Имя должно содержать от 1 до 30 символов"));
      return;
    }

    try {
      const context = roomManager.createRoom(parsed.data.playerName, socket.id);
      await attachSocket(socket, context);
      emitRoom(io, roomManager, context.room);
      callback({ ok: true, data: roomManager.toSessionData(context.room, context.player) });
      console.info(`Создана комната ${context.room.code}`);
    } catch (error) {
      callback(errorResult(error));
    }
  });

  socket.on("room:join", async (payload, callback) => {
    if (typeof callback !== "function") return;
    const parsed = joinRoomSchema.safeParse(payload);
    if (!parsed.success) {
      callback(invalidPayload("Проверьте имя игрока и код комнаты"));
      return;
    }

    try {
      const context = roomManager.joinRoom(
        parsed.data.roomCode,
        parsed.data.playerName,
        socket.id,
      );
      await attachSocket(socket, context);

      context.room.game = createGame();
      context.room.status = "playing";
      context.room.updatedAt = Date.now();

      emitRoom(io, roomManager, context.room);
      sendGameState(io, context.room, "game:started");
      callback({ ok: true, data: roomManager.toSessionData(context.room, context.player) });
      console.info(`В комнате ${context.room.code} начался матч`);
    } catch (error) {
      callback(errorResult(error));
    }
  });

  socket.on("session:resume", async (payload, callback) => {
    if (typeof callback !== "function") return;
    const parsed = resumeSessionSchema.safeParse(payload);
    if (!parsed.success) {
      callback(invalidPayload("Некорректные данные сохранённой сессии"));
      return;
    }

    try {
      const context = roomManager.resumeSession(
        parsed.data.roomCode,
        parsed.data.sessionToken,
        socket.id,
      );
      await attachSocket(socket, context);
      emitRoom(io, roomManager, context.room);
      io.to(context.room.code).emit("player:connection", {
        seat: context.player.seat,
        connected: true,
      });
      if (context.room.game) sendGameState(io, context.room);
      callback({ ok: true, data: roomManager.toSessionData(context.room, context.player) });
      console.info(`Игрок ${context.player.seat} вернулся в комнату ${context.room.code}`);
    } catch (error) {
      callback(errorResult(error));
    }
  });
}

export function handleDisconnect(
  io: GameServer,
  roomManager: RoomManager,
  socketId: string,
): void {
  const context = roomManager.disconnectPlayer(socketId);
  if (!context) return;

  emitRoom(io, roomManager, context.room);
  io.to(context.room.code).emit("player:connection", {
    seat: context.player.seat,
    connected: false,
    reconnectDeadline: Date.now() + config.reconnectTimeoutMs,
  });
  console.info(`Игрок ${context.player.seat} отключился от комнаты ${context.room.code}`);
}

export function toClientError(code: string, message: string): ClientError {
  return { code, message };
}
