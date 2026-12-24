import type { Seat } from "../../../shared/protocol.js";
import type { ServerGameState } from "../game/game.types.js";

export type RoomStatus = "waiting" | "playing" | "finished";

export interface RoomPlayer {
  playerId: string;
  sessionToken: string;
  socketId: string | null;
  name: string;
  seat: Seat;
  connected: boolean;
  disconnectedAt: number | null;
  processedActionIds: Set<string>;
}

export interface GameRoom {
  id: string;
  code: string;
  status: RoomStatus;
  players: Partial<Record<Seat, RoomPlayer>>;
  game: ServerGameState | null;
  createdAt: number;
  updatedAt: number;
}

export interface PlayerContext {
  room: GameRoom;
  player: RoomPlayer;
}

export type RoomErrorCode =
  | "ROOM_NOT_FOUND"
  | "ROOM_FULL"
  | "GAME_ALREADY_STARTED"
  | "PLAYER_ALREADY_IN_ROOM"
  | "INVALID_SESSION";

export class RoomError extends Error {
  constructor(
    public readonly code: RoomErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "RoomError";
  }
}
