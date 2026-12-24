import { randomUUID } from "node:crypto";
import type { ClientRoomView, Seat, SessionData } from "../../../shared/protocol.js";
import { config } from "../config.js";
import { createRoomCode, normalizeRoomCode } from "./room-code.js";
import {
  RoomError,
  type GameRoom,
  type PlayerContext,
  type RoomPlayer,
} from "./room.types.js";

export class RoomManager {
  private readonly rooms = new Map<string, GameRoom>();

  createRoom(playerName: string, socketId: string): PlayerContext {
    this.ensureSocketIsFree(socketId);
    const now = Date.now();
    const code = createRoomCode((candidate) => this.rooms.has(candidate));
    const player = this.createPlayer(playerName, "seat1", socketId);
    const room: GameRoom = {
      id: randomUUID(),
      code,
      status: "waiting",
      players: { seat1: player },
      game: null,
      createdAt: now,
      updatedAt: now,
    };

    this.rooms.set(code, room);
    return { room, player };
  }

  joinRoom(rawCode: string, playerName: string, socketId: string): PlayerContext {
    this.ensureSocketIsFree(socketId);
    const room = this.getRequiredRoom(rawCode);
    if (room.players.seat2) throw new RoomError("ROOM_FULL", "В комнате уже находятся два игрока");
    if (room.status !== "waiting") {
      throw new RoomError("GAME_ALREADY_STARTED", "Матч в этой комнате уже начался");
    }

    const player = this.createPlayer(playerName, "seat2", socketId);
    room.players.seat2 = player;
    room.updatedAt = Date.now();
    return { room, player };
  }

  resumeSession(rawCode: string, sessionToken: string, socketId: string): PlayerContext {
    const room = this.getRequiredRoom(rawCode);
    const player = Object.values(room.players).find(
      (candidate) => candidate?.sessionToken === sessionToken,
    );

    if (!player) throw new RoomError("INVALID_SESSION", "Сессия игрока не найдена");

    player.socketId = socketId;
    player.connected = true;
    player.disconnectedAt = null;
    room.updatedAt = Date.now();
    return { room, player };
  }

  getRoom(rawCode: string): GameRoom | undefined {
    return this.rooms.get(normalizeRoomCode(rawCode));
  }

  findPlayerBySocket(socketId: string): PlayerContext | undefined {
    for (const room of this.rooms.values()) {
      for (const player of Object.values(room.players)) {
        if (player?.socketId === socketId) return { room, player };
      }
    }
    return undefined;
  }

  disconnectPlayer(socketId: string): PlayerContext | undefined {
    const context = this.findPlayerBySocket(socketId);
    if (!context) return undefined;

    context.player.socketId = null;
    context.player.connected = false;
    context.player.disconnectedAt = Date.now();
    context.room.updatedAt = Date.now();
    return context;
  }

  removeRoom(rawCode: string): void {
    this.rooms.delete(normalizeRoomCode(rawCode));
  }

  cleanupExpiredRooms(now = Date.now()): string[] {
    const removed: string[] = [];

    for (const [code, room] of this.rooms) {
      const players = Object.values(room.players).filter(
        (player): player is RoomPlayer => Boolean(player),
      );
      const disconnectedTooLong = players.some(
        (player) =>
          !player.connected &&
          player.disconnectedAt !== null &&
          now - player.disconnectedAt >= config.reconnectTimeoutMs,
      );
      const isOldWaitingRoom =
        room.status === "waiting" && now - room.updatedAt >= config.emptyRoomLifetimeMs;
      const isOldFinishedRoom =
        room.status === "finished" && now - room.updatedAt >= config.finishedRoomLifetimeMs;

      if (isOldWaitingRoom || isOldFinishedRoom || disconnectedTooLong) {
        this.rooms.delete(code);
        removed.push(code);
      }
    }

    return removed;
  }

  toClientRoom(room: GameRoom): ClientRoomView {
    return {
      roomCode: room.code,
      status: room.status,
      players: Object.values(room.players)
        .filter((player): player is RoomPlayer => Boolean(player))
        .map((player) => ({
          seat: player.seat,
          name: player.name,
          connected: player.connected,
        })),
    };
  }

  toSessionData(room: GameRoom, player: RoomPlayer): SessionData {
    return {
      roomCode: room.code,
      playerId: player.playerId,
      sessionToken: player.sessionToken,
      mySeat: player.seat,
    };
  }

  private getRequiredRoom(rawCode: string): GameRoom {
    const room = this.getRoom(rawCode);
    if (!room) throw new RoomError("ROOM_NOT_FOUND", "Комната с таким кодом не найдена");
    return room;
  }

  private ensureSocketIsFree(socketId: string): void {
    if (this.findPlayerBySocket(socketId)) {
      throw new RoomError("PLAYER_ALREADY_IN_ROOM", "Игрок уже находится в комнате");
    }
  }

  private createPlayer(name: string, seat: Seat, socketId: string): RoomPlayer {
    return {
      playerId: randomUUID(),
      sessionToken: randomUUID(),
      socketId,
      name,
      seat,
      connected: true,
      disconnectedAt: null,
      processedActionIds: new Set<string>(),
    };
  }
}
