import { io, type Socket } from "socket.io-client";
import type {
  ClientToServerEvents,
  ServerToClientEvents,
} from "../../shared/protocol";

const serverUrl =
  import.meta.env.VITE_SERVER_URL ?? "http://localhost:3000";

export const socket: Socket<
  ServerToClientEvents,
  ClientToServerEvents
> = io(serverUrl, {autoConnect: false,});