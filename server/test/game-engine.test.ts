import assert from "node:assert/strict";
import test from "node:test";
import { attackCard, attackHero, createGame, endTurn, playCard } from "../src/game/game-engine.js";
import { createGameView } from "../src/game/game-view.js";

test("новая игра создаёт руки и назначает первый ход", () => {
  const game = createGame();

  assert.equal(game.currentTurn, "seat1");
  assert.equal(game.players.seat1.cards.filter((card) => card.zone === "hand").length, 6);
  assert.equal(game.players.seat2.cards.filter((card) => card.zone === "hand").length, 6);
});

test("игрок может сыграть карту только в свой ход и при достаточной мане", () => {
  const game = createGame();
  const card = game.players.seat1.cards.find((item) => item.zone === "hand")!;
  game.players.seat1.mana = card.mana;

  const wrongTurn = playCard(game, "seat2", game.players.seat2.cards[0].id);
  assert.equal(wrongTurn.ok, false);
  if (!wrongTurn.ok) assert.equal(wrongTurn.error.code, "NOT_YOUR_TURN");

  const result = playCard(game, "seat1", card.id);
  assert.equal(result.ok, true);
  if (!result.ok) return;

  assert.equal(result.state.players.seat1.mana, 0);
  assert.equal(
    result.state.players.seat1.cards.find((item) => item.id === card.id)?.zone,
    "board",
  );
  assert.equal(game.players.seat1.cards.find((item) => item.id === card.id)?.zone, "hand");
});

test("карта с провокацией защищает остальные цели и героя", () => {
  const game = createGame();
  const attacker = game.players.seat1.cards[0];
  const taunt = game.players.seat2.cards.find((card) => card.type === "taunt")!;
  const regularTarget = game.players.seat2.cards.find((card) => card.type !== "taunt")!;
  attacker.zone = "board";
  attacker.canAttack = true;
  taunt.zone = "board";
  regularTarget.zone = "board";

  const heroResult = attackHero(game, "seat1", attacker.id);
  assert.equal(heroResult.ok, false);
  if (!heroResult.ok) assert.equal(heroResult.error.code, "TAUNT_BLOCKS_TARGET");

  const cardResult = attackCard(game, "seat1", attacker.id, regularTarget.id);
  assert.equal(cardResult.ok, false);
  if (!cardResult.ok) assert.equal(cardResult.error.code, "TAUNT_BLOCKS_TARGET");
});

test("завершение хода переключает игрока и подготавливает его поле", () => {
  const game = createGame();
  const boardCard = game.players.seat2.cards[0];
  boardCard.zone = "board";
  boardCard.canAttack = false;

  const result = endTurn(game, "seat1");
  assert.equal(result.ok, true);
  if (!result.ok) return;

  assert.equal(result.state.currentTurn, "seat2");
  assert.equal(result.state.players.seat2.mana, 1);
  assert.equal(
    result.state.players.seat2.cards.find((card) => card.id === boardCard.id)?.canAttack,
    true,
  );
});

test("представление матча не раскрывает карты руки противника", () => {
  const view = createGameView(createGame(), "seat1", "ABC234");

  assert.equal(view.self.hand.length, 6);
  assert.equal(view.opponent.handSize, 6);
  assert.equal("hand" in view.opponent, false);
});
