import type { ClientGameEvent, Seat } from "../../../shared/protocol.js";
import { createDeck, drawCardsToHandLimit } from "./deck.js";
import {
  MAX_BOARD_CARDS,
  MAX_HEALTH,
  MAX_MANA,
  type GameCommandResult,
  type GameRuleErrorCode,
  type ServerGameCard,
  type ServerGameState,
} from "./game.types.js";

const otherSeat = (seat: Seat): Seat => (seat === "seat1" ? "seat2" : "seat1");

function fail(code: GameRuleErrorCode, message: string): GameCommandResult {
  return { ok: false, error: { code, message } };
}

function cloneState(state: ServerGameState): ServerGameState {
  return structuredClone(state);
}

function validateTurn(
  state: ServerGameState,
  actor: Seat,
): GameCommandResult | null {
  if (state.status === "finished") {
    return fail("GAME_ALREADY_FINISHED", "Игра уже завершена");
  }

  if (state.currentTurn !== actor) {
    return fail("NOT_YOUR_TURN", "Сейчас ход другого игрока");
  }

  return null;
}

function findCard(
  cards: ServerGameCard[],
  cardId: string,
): ServerGameCard | undefined {
  return cards.find((card) => card.id === cardId);
}

export function createGame(): ServerGameState {
  return {
    players: {
      seat1: {
        health: MAX_HEALTH,
        mana: 1,
        cards: drawCardsToHandLimit(createDeck("seat1")),
      },
      seat2: {
        health: MAX_HEALTH,
        mana: 0,
        cards: drawCardsToHandLimit(createDeck("seat2")),
      },
    },
    currentTurn: "seat1",
    turn: 1,
    status: "playing",
    winner: null,
  };
}

export function playCard(
  state: ServerGameState,
  actor: Seat,
  cardId: string,
): GameCommandResult {
  const turnError = validateTurn(state, actor);
  if (turnError) return turnError;

  const player = state.players[actor];
  const card = findCard(player.cards, cardId);
  if (!card) return fail("CARD_NOT_FOUND", "Карта не найдена");
  if (card.zone !== "hand")
    return fail("CARD_NOT_IN_HAND", "Карта не находится в руке");
  if (player.mana < card.mana)
    return fail("NOT_ENOUGH_MANA", "Недостаточно маны");
  if (
    player.cards.filter((item) => item.zone === "board").length >=
    MAX_BOARD_CARDS
  ) {
    return fail("BOARD_IS_FULL", "На игровом поле нет свободного места");
  }

  const next = cloneState(state);
  const nextPlayer = next.players[actor];
  nextPlayer.mana -= card.mana;
  nextPlayer.cards = nextPlayer.cards.map((item) =>
    item.id === cardId
      ? { ...item, zone: "board", canAttack: false, playedThisTurn: true }
      : item,
  );

  return {
    ok: true,
    state: next,
    events: [{ type: "CARD_PLAYED", actor, cardId }],
  };
}

export function returnCard(
  state: ServerGameState,
  actor: Seat,
  cardId: string,
): GameCommandResult {
  const turnError = validateTurn(state, actor);
  if (turnError) return turnError;

  const card = findCard(state.players[actor].cards, cardId);
  if (!card) return fail("CARD_NOT_FOUND", "Карта не найдена");
  if (card.zone !== "board" || !card.playedThisTurn) {
    return fail(
      "CARD_CANNOT_BE_RETURNED",
      "Можно вернуть только карту, сыгранную в этом ходу",
    );
  }

  const next = cloneState(state);
  const player = next.players[actor];
  player.mana = Math.min(MAX_MANA, player.mana + card.mana);
  player.cards = player.cards.map((item) =>
    item.id === cardId
      ? { ...item, zone: "hand", canAttack: false, playedThisTurn: false }
      : item,
  );

  return {
    ok: true,
    state: next,
    events: [{ type: "CARD_RETURNED", actor, cardId }],
  };
}

export function attackCard(
  state: ServerGameState,
  actor: Seat,
  attackerId: string,
  targetId: string,
): GameCommandResult {
  const turnError = validateTurn(state, actor);
  if (turnError) return turnError;

  const opponent = otherSeat(actor);
  const attacker = findCard(state.players[actor].cards, attackerId);
  const target = findCard(state.players[opponent].cards, targetId);

  if (!attacker) return fail("CARD_NOT_FOUND", "Атакующая карта не найдена");
  if (attacker.zone !== "board")
    return fail("CARD_NOT_ON_BOARD", "Атакующая карта не находится на поле");
  if (!attacker.canAttack)
    return fail("CARD_CANNOT_ATTACK", "Эта карта сейчас не может атаковать");
  if (!target || target.zone !== "board")
    return fail("INVALID_TARGET", "Выбрана недоступная цель");

  const next = cloneState(state);
  next.players[actor].cards = next.players[actor].cards.map((card) =>
    card.id === attackerId ? { ...card, canAttack: false } : card,
  );
  next.players[opponent].cards = next.players[opponent].cards.map((card) => {
    if (card.id !== targetId) return card;
    const health = card.health - attacker.attack;
    return { ...card, health, zone: health <= 0 ? "discard" : "board" };
  });

  return {
    ok: true,
    state: next,
    events: [
      {
        type: "CARD_ATTACKED",
        actor,
        attackerId,
        targetId,
        damage: attacker.attack,
      },
    ],
  };
}

export function attackHero(
  state: ServerGameState,
  actor: Seat,
  attackerId: string,
): GameCommandResult {
  const turnError = validateTurn(state, actor);
  if (turnError) return turnError;

  const opponent = otherSeat(actor);
  const attacker = findCard(state.players[actor].cards, attackerId);
  if (!attacker) return fail("CARD_NOT_FOUND", "Атакующая карта не найдена");
  if (attacker.zone !== "board")
    return fail("CARD_NOT_ON_BOARD", "Атакующая карта не находится на поле");
  if (!attacker.canAttack)
    return fail("CARD_CANNOT_ATTACK", "Эта карта сейчас не может атаковать");
  if (
    state.players[opponent].cards.some(
      (card) => card.zone === "board" && card.type === "taunt",
    )
  ) {
    return fail("TAUNT_BLOCKS_TARGET", "Героя защищает карта с провокацией");
  }

  const next = cloneState(state);
  next.players[actor].cards = next.players[actor].cards.map((card) =>
    card.id === attackerId ? { ...card, canAttack: false } : card,
  );
  next.players[opponent].health = Math.max(
    0,
    next.players[opponent].health - attacker.attack,
  );

  const events: ClientGameEvent[] = [
    {
      type: "HERO_ATTACKED",
      actor,
      attackerId,
      target: opponent,
      damage: attacker.attack,
    },
  ];

  if (next.players[opponent].health === 0) {
    next.status = "finished";
    next.winner = actor;
    events.push({ type: "GAME_FINISHED", winner: actor });
  }

  return { ok: true, state: next, events };
}

export function endTurn(
  state: ServerGameState,
  actor: Seat,
): GameCommandResult {
  const turnError = validateTurn(state, actor);
  if (turnError) return turnError;

  const next = cloneState(state);
  const nextSeat = otherSeat(actor);
  const nextTurn = nextSeat === "seat1" ? next.turn + 1 : next.turn;

  next.currentTurn = nextSeat;
  next.turn = nextTurn;
  next.players[nextSeat].mana = Math.min(nextTurn, MAX_MANA);
  next.players[nextSeat].cards = drawCardsToHandLimit(
    next.players[nextSeat].cards,
  ).map((card) => ({
    ...card,
    canAttack: card.zone === "board",
    playedThisTurn: false,
  }));

  return {
    ok: true,
    state: next,
    events: [{ type: "TURN_ENDED", actor, currentTurn: nextSeat }],
  };
}
