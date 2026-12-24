import assert from "node:assert/strict";
import test from "node:test";
import { RoomManager } from "../src/rooms/room-manager.js";
import { RoomError } from "../src/rooms/room.types.js";

test("создание и подключение назначают разные места", () => {
  const manager = new RoomManager();
  const host = manager.createRoom("Первый", "socket-1");
  const guest = manager.joinRoom(host.room.code.toLowerCase(), "Второй", "socket-2");

  assert.equal(host.player.seat, "seat1");
  assert.equal(guest.player.seat, "seat2");
  assert.equal(host.room, guest.room);
});

test("третий игрок не может войти в заполненную комнату", () => {
  const manager = new RoomManager();
  const host = manager.createRoom("Первый", "socket-1");
  manager.joinRoom(host.room.code, "Второй", "socket-2");

  assert.throws(
    () => manager.joinRoom(host.room.code, "Третий", "socket-3"),
    (error) => error instanceof RoomError && error.code === "ROOM_FULL",
  );
});

test("сессию можно восстановить только с правильным токеном", () => {
  const manager = new RoomManager();
  const host = manager.createRoom("Первый", "socket-old");
  manager.disconnectPlayer("socket-old");

  const resumed = manager.resumeSession(host.room.code, host.player.sessionToken, "socket-new");
  assert.equal(resumed.player.socketId, "socket-new");
  assert.equal(resumed.player.connected, true);

  assert.throws(
    () => manager.resumeSession(host.room.code, "00000000-0000-4000-8000-000000000000", "x"),
    (error) => error instanceof RoomError && error.code === "INVALID_SESSION",
  );
});
