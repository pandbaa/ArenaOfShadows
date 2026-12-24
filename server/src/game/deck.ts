import { randomUUID } from "node:crypto";
import type { Seat } from "../../../shared/protocol.js";
import {
  MAX_HAND_CARDS,
  type CardDefinition,
  type ServerGameCard,
} from "./game.types.js";

export const CARD_DEFINITIONS: CardDefinition[] = [
  {
    definitionId: 1,
    name: "Archivist",
    mana: 4,
    health: 4,
    attack: 3,
    imageUrl: "/img/Cards/1.png",
  },
  {
    definitionId: 2,
    name: "Inventor",
    mana: 4,
    health: 5,
    attack: 4,
    imageUrl: "/img/Cards/2.png",
  },
  {
    definitionId: 3,
    name: "Blacksmith",
    mana: 3,
    health: 4,
    attack: 3,
    imageUrl: "/img/Cards/3.png",
  },
  {
    definitionId: 4,
    name: "Druid",
    mana: 2,
    health: 2,
    attack: 3,
    imageUrl: "/img/Cards/4.png",
  },
  {
    definitionId: 5,
    name: "Pyromancer",
    mana: 4,
    health: 3,
    attack: 6,
    imageUrl: "/img/Cards/5.png",
  },
  {
    definitionId: 6,
    name: "Knight",
    mana: 5,
    health: 3,
    attack: 7,
    imageUrl: "/img/Cards/6.png",
  },
  {
    definitionId: 7,
    name: "Necromancer",
    mana: 6,
    health: 7,
    attack: 5,
    type: "taunt",
    imageUrl: "/img/Cards/7.png",
  },
  {
    definitionId: 8,
    name: "Guardian",
    mana: 1,
    health: 2,
    attack: 1,
    imageUrl: "/img/Cards/8.png",
  },
  {
    definitionId: 9,
    name: "Bastion",
    mana: 5,
    health: 5,
    attack: 5,
    imageUrl: "/img/Cards/9.png",
  },
  {
    definitionId: 10,
    name: "Veteran",
    mana: 1,
    health: 1,
    attack: 1,
    imageUrl: "/img/Cards/10.png",
  },
  {
    definitionId: 11,
    name: "Berserker",
    mana: 5,
    health: 6,
    attack: 4,
    type: "taunt",
    imageUrl: "/img/Cards/11.png",
  },
  {
    definitionId: 12,
    name: "Shadow",
    mana: 3,
    health: 3,
    attack: 4,
    imageUrl: "/img/Cards/12.png",
  },
  {
    definitionId: 13,
    name: "Veil",
    mana: 3,
    health: 2,
    attack: 5,
    imageUrl: "/img/Cards/13.png",
  },
  {
    definitionId: 14,
    name: "Blade",
    mana: 2,
    health: 3,
    attack: 2,
    imageUrl: "/img/Cards/14.png",
  },
  {
    definitionId: 15,
    name: "Oracle",
    mana: 2,
    health: 2,
    attack: 2,
    imageUrl: "/img/Cards/15.png",
  },
  {
    definitionId: 16,
    name: "Spark",
    mana: 3,
    health: 6,
    attack: 1,
    type: "taunt",
    imageUrl: "/img/Cards/16.png",
  },
  {
    definitionId: 17,
    name: "Dragonborn",
    mana: 6,
    health: 3,
    attack: 8,
    imageUrl: "/img/Cards/17.png",
  },
  {
    definitionId: 18,
    name: "Troll",
    mana: 5,
    health: 4,
    attack: 6,
    imageUrl: "/img/Cards/18.png",
  },
  {
    definitionId: 19,
    name: "Fang",
    mana: 4,
    health: 6,
    attack: 3,
    type: "taunt",
    imageUrl: "/img/Cards/19.png",
  },
  {
    definitionId: 20,
    name: "Harpy",
    mana: 2,
    health: 3,
    attack: 2,
    imageUrl: "/img/Cards/20.png",
  },
  {
    definitionId: 21,
    name: "Inquisitor",
    mana: 3,
    health: 5,
    attack: 2,
    type: "taunt",
    imageUrl: "/img/Cards/21.png",
  },
  {
    definitionId: 22,
    name: "Bard",
    mana: 1,
    health: 1,
    attack: 2,
    imageUrl: "/img/Cards/22.png",
  },
];

export function shuffleCards(cards: ServerGameCard[]): ServerGameCard[] {
  const result = [...cards];

  for (let index = result.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[randomIndex]] = [result[randomIndex], result[index]];
  }

  return result;
}

export function createDeck(owner: Seat): ServerGameCard[] {
  return shuffleCards(
    CARD_DEFINITIONS.map((definition) => ({
      ...definition,
      id: randomUUID(),
      maxHealth: definition.health,
      owner,
      zone: "deck" as const,
      canAttack: false,
      playedThisTurn: false,
    })),
  );
}

export function drawCardsToHandLimit(
  cards: ServerGameCard[],
): ServerGameCard[] {
  const handSize = cards.filter((card) => card.zone === "hand").length;
  let cardsToDraw = Math.max(0, MAX_HAND_CARDS - handSize);

  return cards.map((card) => {
    if (card.zone !== "deck" || cardsToDraw === 0) return card;

    cardsToDraw -= 1;
    return { ...card, zone: "hand" };
  });
}
