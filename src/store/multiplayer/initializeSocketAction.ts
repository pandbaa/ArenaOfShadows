import type { StoreApi } from "zustand";
import { socket } from "../../socket/socket";
import type { MultiplayerStore } from "./multiplayer.types";
import { useNotificationStore } from "../notification/notification.store";
//import { useMultiplayerStore } from "./multiplayer.store";
import { useDamageStore } from "../damage/damage.store";

type SetMultiplayerState = StoreApi<MultiplayerStore>["setState"];
type GetMultiplayerState = StoreApi<MultiplayerStore>["getState"];

let isSocketInitialized = false;

export function initializeSocket(
  set: SetMultiplayerState,
  get: GetMultiplayerState,
): void {
  if (isSocketInitialized) {
    if (!socket.connected) {
      set({ connectionStatus: "connecting" });
      socket.connect();
    }
    return;
  }

  isSocketInitialized = true;

  socket.on("connect", () => {
    set({
      connectionStatus: "connected",
      error: null,
    });
    void get().resumeSession();
  });

  socket.on("disconnect", () => {
    set({ connectionStatus: "disconnected" });
  });

  socket.io.on("reconnect_attempt", () => {
    set({ connectionStatus: "reconnecting" });
  });

  socket.on("room:updated", (room) => {
    set({
      room,
      roomCode: room.roomCode,
    });
  });

  socket.on("game:started", (game) => {
    set({
      game,
      roomCode: game.roomCode,
      mySeat: game.mySeat,
      isActionPending: false,
    });
  });

  socket.on("game:state", (game) => {
    const previousStatus = get().game?.status;
    set({
      game,
      roomCode: game.roomCode,
      mySeat: game.mySeat,
      isActionPending: false,
    });
    const hasJustFinished =
      previousStatus !== "finished" && game.status === "finished";

    if (!hasJustFinished) return;

    const isWinner = game.winner === game.mySeat;

    useNotificationStore
      .getState()
      .show(
        isWinner ? "Ты выиграл!" : "Ты проиграл",
        isWinner ? "win" : "lose",
      );
    //const finishedRoomCode = game.roomCode;

    window.setTimeout(() => {
      //const currentGame = get().game;

      // Защита от старого таймера:
      // не выходим, если пользователь уже оказался в другой игре.
/*       if (
        currentGame?.roomCode !== finishedRoomCode ||
        currentGame.status !== "finished"
      ) {
        return;
      } */

      get().leaveLocalSession();
    }, 5000);
  });

  socket.on("game:error", (error) => {
    set({
      error,
      isActionPending: false,
    });
  });

  socket.on("player:connection", (event) => {
    console.info("Player connection changed", event);
  });

  socket.on("game:event", (event) => {
    if (event.type !== "TURN_ENDED") return;
    const mySeat = get().mySeat;

    if (event.currentTurn === mySeat) {
      useNotificationStore.getState().show("Твой ход");
    }
  });

  socket.on("game:event", (event) => {
    if (event.type === "CARD_ATTACKED") {
      useDamageStore.getState().addDamage(event.targetId, event.damage);
    }

    if (event.type === "HERO_ATTACKED") {
      const game = get().game;
      if (!game) return;

      const targetId = event.target === game.mySeat ? "player" : "opponent";
      useDamageStore.getState().addDamage(targetId, event.damage);
    }
  });

  set({ connectionStatus: "connecting" });
  socket.connect();
}
