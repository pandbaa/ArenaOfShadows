import type {
  ClientError,
  ClientGameView,
  ClientRoomView,
  Seat,
} from "../../../shared/protocol";

export type ConnectionStatus =
  | "disconnected"
  | "connecting"
  | "connected"
  | "reconnecting";

export interface MultiplayerState {
  connectionStatus: ConnectionStatus;

  room: ClientRoomView | null;
  game: ClientGameView | null;

  roomCode: string | null;
  mySeat: Seat | null;

  isCreatingRoom: boolean;
  isJoiningRoom: boolean;
  isActionPending: boolean;

  error: ClientError | null;
}

export interface MultiplayerActions {
  initializeSocket(): void;
  createRoom(playerName: string): Promise<boolean>;
  joinRoom(roomCode: string, playerName: string): Promise<boolean>;
  resumeSession(): Promise<boolean>;

  playCard(cardId: string): Promise<boolean>;
  returnCard(cardId: string): Promise<boolean>;
  attackCard(attackerId: string, targetId: string): Promise<boolean>;
  attackHero(attackerId: string): Promise<boolean>;
  endTurn(): Promise<boolean>;

  clearError(): void;
  leaveLocalSession(): void;
}

export type MultiplayerStore = MultiplayerState & MultiplayerActions;
