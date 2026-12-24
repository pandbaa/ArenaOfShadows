import { z } from "zod";
import type {
  ClientError,
  ClientGameEvent,
  EmptyAck,
} from "../../../shared/protocol.js";
import {
  attackCard,
  attackHero,
  endTurn,
  playCard,
  returnCard,
} from "../game/game-engine.js";
import type { GameCommandResult } from "../game/game.types.js";
import { createGameView } from "../game/game-view.js";
import type { RoomManager } from "../rooms/room-manager.js";
import type { GameRoom, PlayerContext } from "../rooms/room.types.js";
import type { GameServer, GameSocket } from "./socket.types.js";

const actionIdSchema = z.string().uuid();
const cardIdSchema = z.string().min(1).max(100);

const playCardSchema = z.object({
  actionId: actionIdSchema,
  cardId: cardIdSchema,
});

const returnCardSchema = playCardSchema;

const attackCardSchema = z.object({
  actionId: actionIdSchema,
  attackerId: cardIdSchema,
  targetId: cardIdSchema,
});

const attackHeroSchema = z.object({
  actionId: actionIdSchema,
  attackerId: cardIdSchema,
});

const endTurnSchema = z.object({
  actionId: actionIdSchema,
});

const success = (): EmptyAck => ({ ok: true, data: {} });
const failure = (error: ClientError): EmptyAck => ({ ok: false, error });

export function sendGameState(
  io: GameServer,
  room: GameRoom,
  event: "game:started" | "game:state" = "game:state",
): void {
  if (!room.game) return;

  for (const player of Object.values(room.players)) {
    if (!player?.socketId) continue;

    const view = createGameView(room.game, player.seat, room.code);
    if (event === "game:started") {
      io.to(player.socketId).emit("game:started", view);
    } else {
      io.to(player.socketId).emit("game:state", view);
    }
  }
}

function sendGameEvents(io: GameServer, room: GameRoom, events: ClientGameEvent[]): void {
  for (const event of events) io.to(room.code).emit("game:event", event);
}

function rememberAction(context: PlayerContext, actionId: string): void {
  context.player.processedActionIds.add(actionId);

  if (context.player.processedActionIds.size > 100) {
    const oldest = context.player.processedActionIds.values().next().value;
    if (oldest) context.player.processedActionIds.delete(oldest);
  }
}

function executeGameCommand(
  io: GameServer,
  socket: GameSocket,
  roomManager: RoomManager,
  actionId: string,
  callback: (result: EmptyAck) => void,
  command: (context: PlayerContext) => GameCommandResult,
): void {
  const context = roomManager.findPlayerBySocket(socket.id);
  if (!context) {
    callback(failure({ code: "PLAYER_NOT_FOUND", message: "Игрок не найден в комнате" }));
    return;
  }

  if (!context.room.game) {
    callback(failure({ code: "GAME_NOT_STARTED", message: "Матч ещё не начался" }));
    return;
  }

  if (context.player.processedActionIds.has(actionId)) {
    callback(success());
    return;
  }

  const result = command(context);
  if (!result.ok) {
    callback(failure(result.error));
    return;
  }

  context.room.game = result.state;
  context.room.updatedAt = Date.now();
  if (result.state.status === "finished") context.room.status = "finished";
  rememberAction(context, actionId);

  sendGameState(io, context.room);
  sendGameEvents(io, context.room, result.events);
  callback(success());
}

function invalidPayload(callback: (result: EmptyAck) => void): void {
  callback(failure({ code: "INVALID_PAYLOAD", message: "Получены некорректные данные команды" }));
}

export function registerGameHandlers(
  io: GameServer,
  socket: GameSocket,
  roomManager: RoomManager,
): void {
  socket.on("game:play-card", (payload, callback) => {
    if (typeof callback !== "function") return;
    const parsed = playCardSchema.safeParse(payload);
    if (!parsed.success) return invalidPayload(callback);

    executeGameCommand(io, socket, roomManager, parsed.data.actionId, callback, (context) =>
      playCard(context.room.game!, context.player.seat, parsed.data.cardId),
    );
  });

  socket.on("game:return-card", (payload, callback) => {
    if (typeof callback !== "function") return;
    const parsed = returnCardSchema.safeParse(payload);
    if (!parsed.success) return invalidPayload(callback);

    executeGameCommand(io, socket, roomManager, parsed.data.actionId, callback, (context) =>
      returnCard(context.room.game!, context.player.seat, parsed.data.cardId),
    );
  });

  socket.on("game:attack-card", (payload, callback) => {
    if (typeof callback !== "function") return;
    const parsed = attackCardSchema.safeParse(payload);
    if (!parsed.success) return invalidPayload(callback);

    executeGameCommand(io, socket, roomManager, parsed.data.actionId, callback, (context) =>
      attackCard(
        context.room.game!,
        context.player.seat,
        parsed.data.attackerId,
        parsed.data.targetId,
      ),
    );
  });

  socket.on("game:attack-hero", (payload, callback) => {
    if (typeof callback !== "function") return;
    const parsed = attackHeroSchema.safeParse(payload);
    if (!parsed.success) return invalidPayload(callback);

    executeGameCommand(io, socket, roomManager, parsed.data.actionId, callback, (context) =>
      attackHero(context.room.game!, context.player.seat, parsed.data.attackerId),
    );
  });

  socket.on("game:end-turn", (payload, callback) => {
    if (typeof callback !== "function") return;
    const parsed = endTurnSchema.safeParse(payload);
    if (!parsed.success) return invalidPayload(callback);

    executeGameCommand(io, socket, roomManager, parsed.data.actionId, callback, (context) =>
      endTurn(context.room.game!, context.player.seat),
    );
  });
}
