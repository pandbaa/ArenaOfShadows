export type Seat = "seat1" | "seat2";

export type RoomStatus = "waiting" | "playing" | "finished";
export type GameStatus = "playing" | "finished";
export type CardType = "taunt";

export interface ClientCard {
  id: string;
  definitionId: number;
  name: string;
  nameRu: string;
  mana: number;
  health: number;
  maxHealth: number;
  attack: number;
  type?: CardType;
  imageUrl: string;
  canAttack: boolean;
  playedThisTurn: boolean;
}

export interface ClientPlayerView {
  health: number;
  mana: number;
  hand: ClientCard[];
  board: ClientCard[];
  deckSize: number;
  discardSize: number;
  defeatedCardIds?: string[];
}

export interface ClientOpponentView {
  health: number;
  mana: number;
  handSize: number;
  board: ClientCard[];
  deckSize: number;
  discardSize: number;
  defeatedCardIds?: string[];
}

export interface ClientGameView {
  roomCode: string;
  mySeat: Seat;
  currentTurn: Seat;
  turn: number;
  status: GameStatus;
  winner: Seat | null;
  self: ClientPlayerView;
  opponent: ClientOpponentView;
}

export interface ClientRoomPlayer {
  seat: Seat;
  name: string;
  connected: boolean;
}

export interface ClientRoomView {
  roomCode: string;
  status: RoomStatus;
  players: ClientRoomPlayer[];
}

export interface ClientError {
  code: string;
  message: string;
}

export type Ack<T> = { ok: true; data: T } | { ok: false; error: ClientError };
export type EmptyAck = Ack<Record<string, never>>;

export interface SessionData {
  roomCode: string;
  playerId: string;
  sessionToken: string;
  mySeat: Seat;
}

export interface CreateRoomPayload {
  playerName: string;
}

export interface JoinRoomPayload {
  roomCode: string;
  playerName: string;
}

export interface ResumeSessionPayload {
  roomCode: string;
  sessionToken: string;
}

export interface GameActionPayload {
  actionId: string;
}

export interface PlayCardPayload extends GameActionPayload {
  cardId: string;
}

export interface ReturnCardPayload extends GameActionPayload {
  cardId: string;
}

export interface AttackCardPayload extends GameActionPayload {
  attackerId: string;
  targetId: string;
}

export interface AttackHeroPayload extends GameActionPayload {
  attackerId: string;
}

export type EndTurnPayload = GameActionPayload;

export type ClientGameEvent =
  | {
      type: "CARD_PLAYED";
      actor: Seat;
      cardId: string;
    }
  | {
      type: "CARD_RETURNED";
      actor: Seat;
      cardId: string;
    }
  | {
      type: "CARD_ATTACKED";
      actor: Seat;
      attackerId: string;
      targetId: string;
      damage: number;
    }
  | {
      type: "HERO_ATTACKED";
      actor: Seat;
      attackerId: string;
      target: Seat;
      damage: number;
    }
  | {
      type: "TURN_ENDED";
      actor: Seat;
      currentTurn: Seat;
    }
  | {
      type: "GAME_FINISHED";
      winner: Seat;
    };

export interface PlayerConnectionEvent {
  seat: Seat;
  connected: boolean;
  reconnectDeadline?: number;
}

export interface ClientToServerEvents {
  "room:create": (
    payload: CreateRoomPayload,
    callback: (result: Ack<SessionData>) => void,
  ) => void;
  "room:join": (
    payload: JoinRoomPayload,
    callback: (result: Ack<SessionData>) => void,
  ) => void;
  "session:resume": (
    payload: ResumeSessionPayload,
    callback: (result: Ack<SessionData>) => void,
  ) => void;
  "game:play-card": (
    payload: PlayCardPayload,
    callback: (result: EmptyAck) => void,
  ) => void;
  "game:return-card": (
    payload: ReturnCardPayload,
    callback: (result: EmptyAck) => void,
  ) => void;
  "game:attack-card": (
    payload: AttackCardPayload,
    callback: (result: EmptyAck) => void,
  ) => void;
  "game:attack-hero": (
    payload: AttackHeroPayload,
    callback: (result: EmptyAck) => void,
  ) => void;
  "game:end-turn": (
    payload: EndTurnPayload,
    callback: (result: EmptyAck) => void,
  ) => void;
}

export interface ServerToClientEvents {
  "room:updated": (room: ClientRoomView) => void;
  "game:started": (game: ClientGameView) => void;
  "game:state": (game: ClientGameView) => void;
  "game:event": (event: ClientGameEvent) => void;
  "game:error": (error: ClientError) => void;
  "player:connection": (event: PlayerConnectionEvent) => void;
}
