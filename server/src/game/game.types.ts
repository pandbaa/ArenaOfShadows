import type { CardType, ClientGameEvent, Seat } from "../../../shared/protocol.js";

export const MAX_MANA = 6;
export const MAX_HEALTH = 25;
export const MAX_HAND_CARDS = 6;
export const MAX_BOARD_CARDS = 6;

export type CardZone = "deck" | "hand" | "board" | "discard";

export interface CardDefinition {
  definitionId: number;
  name: string;
  nameRu: string;
  mana: number;
  health: number;
  attack: number;
  type?: CardType;
  imageUrl: string;
}

export interface ServerGameCard extends CardDefinition {
  id: string;
  owner: Seat;
  zone: CardZone;
  canAttack: boolean;
  playedThisTurn: boolean;
  maxHealth: number;
}

export interface ServerPlayerState {
  health: number;
  mana: number;
  cards: ServerGameCard[];
}

export interface ServerGameState {
  players: Record<Seat, ServerPlayerState>;
  currentTurn: Seat;
  turn: number;
  status: "playing" | "finished";
  winner: Seat | null;
}

export type GameRuleErrorCode =
  | "GAME_ALREADY_FINISHED"
  | "NOT_YOUR_TURN"
  | "CARD_NOT_FOUND"
  | "CARD_NOT_IN_HAND"
  | "CARD_NOT_ON_BOARD"
  | "NOT_ENOUGH_MANA"
  | "BOARD_IS_FULL"
  | "CARD_CANNOT_ATTACK"
  | "INVALID_TARGET"
  | "TAUNT_BLOCKS_TARGET"
  | "CARD_CANNOT_BE_RETURNED";

export interface GameRuleError {
  code: GameRuleErrorCode;
  message: string;
}

export type GameCommandResult =
  | {
      ok: true;
      state: ServerGameState;
      events: ClientGameEvent[];
    }
  | {
      ok: false;
      error: GameRuleError;
    };
