export interface StoredGameSession {
  roomCode: string;
  sessionToken: string;
}

const SESSION_KEY = "game-session";

export function saveGameSession(session: StoredGameSession,): void {
  localStorage.setItem(
    SESSION_KEY,
    JSON.stringify(session),
  );
}

export function getGameSession(): StoredGameSession | null {
  const value = localStorage.getItem(SESSION_KEY);
  if (!value) return null

  try {
    return JSON.parse(value) as StoredGameSession;
  } catch {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
}

export function removeGameSession(): void {
  localStorage.removeItem(SESSION_KEY);
}