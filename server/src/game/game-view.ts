import type {
  ClientCard,
  ClientGameView,
  Seat,
} from "../../../shared/protocol.js";
import type { ServerGameCard, ServerGameState } from "./game.types.js";

const otherSeat = (seat: Seat): Seat => (seat === "seat1" ? "seat2" : "seat1");

function getDefeatedCardIds(cards: ServerGameCard[]): string[] {
  return cards
    .filter((card) => card.zone === "discard" && card.health <= 0)
    .map((card) => card.id);
}

function toClientCard(card: ServerGameCard): ClientCard {
  return {
    id: card.id,
    definitionId: card.definitionId,
    name: card.name,
    nameRu: card.nameRu,
    mana: card.mana,
    health: card.health,
    attack: card.attack,
    type: card.type,
    imageUrl: card.imageUrl,
    canAttack: card.canAttack,
    playedThisTurn: card.playedThisTurn,
    maxHealth: card.maxHealth,
  };
}

export function createGameView(
  state: ServerGameState,
  viewerSeat: Seat,
  roomCode: string,
): ClientGameView {
  const opponentSeat = otherSeat(viewerSeat);
  const self = state.players[viewerSeat];
  const opponent = state.players[opponentSeat];

  return {
    roomCode,
    mySeat: viewerSeat,
    currentTurn: state.currentTurn,
    turn: state.turn,
    status: state.status,
    winner: state.winner,
    self: {
      health: self.health,
      mana: self.mana,
      hand: self.cards.filter((card) => card.zone === "hand").map(toClientCard),
      board: self.cards.filter((card) => card.zone === "board").map(toClientCard),
      deckSize: self.cards.filter((card) => card.zone === "deck").length,
      discardSize: self.cards.filter((card) => card.zone === "discard").length,
      defeatedCardIds: getDefeatedCardIds(self.cards),
    },
    opponent: {
      health: opponent.health,
      mana: opponent.mana,
      handSize: opponent.cards.filter((card) => card.zone === "hand").length,
      board: opponent.cards.filter((card) => card.zone === "board").map(toClientCard),
      deckSize: opponent.cards.filter((card) => card.zone === "deck").length,
      discardSize: opponent.cards.filter((card) => card.zone === "discard").length,
      defeatedCardIds: getDefeatedCardIds(opponent.cards),
    },
  };
}
