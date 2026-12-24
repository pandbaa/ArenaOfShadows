import { io, type Socket } from "socket.io-client";
import type {
  ClientToServerEvents,
  ServerToClientEvents,
} from "../../shared/protocol";

/* const serverUrl =
  import.meta.env.VITE_SERVER_URL ?? "https://stone-2m6x.onrender.com"; */
const serverUrl = "https://stone-2m6x.onrender.com"

export const socket: Socket<
  ServerToClientEvents,
  ClientToServerEvents
> = io(serverUrl, {autoConnect: false,});