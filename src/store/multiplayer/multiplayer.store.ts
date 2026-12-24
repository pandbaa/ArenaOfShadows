import { create } from "zustand";
import type { EmptyAck, SessionData } from "../../../shared/protocol";
import { socket } from "../../socket/socket";
import { getGameSession, removeGameSession,saveGameSession} from "../../socket/socket-session";
import { initializeSocket } from "./initializeSocketAction";
import type { MultiplayerState,MultiplayerStore} from "./multiplayer.types";

const initialState: MultiplayerState = {
  connectionStatus: "disconnected",
  room: null,
  game: null,
  roomCode: null,
  mySeat: null,

  isCreatingRoom: false,
  isJoiningRoom: false,
  isActionPending: false,

  error: null,
};

export const useMultiplayerStore = create<MultiplayerStore>((set, get) => {
  const saveSessionData = (session: SessionData): void => {
    saveGameSession({
      roomCode: session.roomCode,
      sessionToken: session.sessionToken,
    });

    set({
      roomCode: session.roomCode,
      mySeat: session.mySeat,
      error: null,
    });
  };

  const runGameAction = (
    emitAction: (callback: (result: EmptyAck) => void) => void,
  ): Promise<boolean> => {
    set({
      isActionPending: true,
      error: null,
    });

    return new Promise((resolve) => {
      emitAction((result) => {
        if (!result.ok) {
          set({
            isActionPending: false,
            error: result.error,
          });
          resolve(false);
          return;
        }

        set({ isActionPending: false });
        resolve(true);
      });
    });
  };

  return {
    ...initialState,

    initializeSocket: () => {
      initializeSocket(set, get);
    },

    createRoom: (playerName) => {
      set({
        isCreatingRoom: true,
        error: null,
      });

      return new Promise((resolve) => {
        socket.emit("room:create", { playerName }, (result) => {
          if (!result.ok) {
            set({
              isCreatingRoom: false,
              error: result.error,
            });
            resolve(false);
            return;
          }

          saveSessionData(result.data);
          set({ isCreatingRoom: false });
          resolve(true);
        });
      });
    },

    joinRoom: (roomCode, playerName) => {
      set({
        isJoiningRoom: true,
        error: null,
      });

      return new Promise((resolve) => {
        socket.emit("room:join", { roomCode, playerName }, (result) => {
          if (!result.ok) {
            set({
              isJoiningRoom: false,
              error: result.error,
            });
            resolve(false);
            return;
          }

          saveSessionData(result.data);
          set({ isJoiningRoom: false });
          resolve(true);
        });
      });
    },

    resumeSession: () => {
      const session = getGameSession();
      if (!session) return Promise.resolve(false);

      set({
        isJoiningRoom: true,
        error: null,
      });

      return new Promise((resolve) => {
        socket.emit("session:resume", session, (result) => {
          if (!result.ok) {
            removeGameSession();
            set({
              room: null,
              game: null,
              roomCode: null,
              mySeat: null,
              isJoiningRoom: false,
              error: result.error,
            });
            resolve(false);
            return;
          }

          saveSessionData(result.data);
          set({ isJoiningRoom: false });
          resolve(true);
        });
      });
    },

    playCard: (cardId) =>
      runGameAction((callback) => {
        socket.emit(
          "game:play-card",
          { actionId: crypto.randomUUID(), cardId },
          callback,
        );
      }),

    returnCard: (cardId) =>
      runGameAction((callback) => {
        socket.emit(
          "game:return-card",
          { actionId: crypto.randomUUID(), cardId },
          callback,
        );
      }),

    attackCard: (attackerId, targetId) =>
      runGameAction((callback) => {
        socket.emit(
          "game:attack-card",
          { actionId: crypto.randomUUID(), attackerId, targetId },
          callback,
        );
      }),

    attackHero: (attackerId) =>
      runGameAction((callback) => {
        socket.emit(
          "game:attack-hero",
          { actionId: crypto.randomUUID(), attackerId },
          callback,
        );
      }),

    endTurn: () =>
      runGameAction((callback) => {
        socket.emit(
          "game:end-turn",
          { actionId: crypto.randomUUID() },
          callback,
        );
      }),

    clearError: () => {
      set({ error: null });
    },

    leaveLocalSession: () => {
      removeGameSession();
      set({
        room: null,
        game: null,
        roomCode: null,
        mySeat: null,
        isCreatingRoom: false,
        isJoiningRoom: false,
        isActionPending: false,
        error: null,
      });
    },
  };
});
