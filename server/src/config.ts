function numberFromEnvironment(name: string, fallback: number): number {
  const value = process.env[name];
  if (!value) return fallback;

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export const config = {
  port: numberFromEnvironment("PORT", 3000),
  clientOrigin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173",
  reconnectTimeoutMs: numberFromEnvironment("RECONNECT_TIMEOUT_MS", 120_000),
  emptyRoomLifetimeMs: numberFromEnvironment("EMPTY_ROOM_LIFETIME_MS", 30 * 60_000),
  finishedRoomLifetimeMs: numberFromEnvironment("FINISHED_ROOM_LIFETIME_MS", 10 * 60_000),
  cleanupIntervalMs: 30_000,
} as const;
