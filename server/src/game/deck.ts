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
    name: "Depthling",
    nameRu: "Глубинный отпрыск", 
    mana: 4,
    health: 4,
    attack: 3,
    imageUrl: "img/Cards/1.png",
  },
  {
    definitionId: 2,
    name: "Jarl",
    nameRu: "Яростный ярл", 
    mana: 4,
    health: 5,
    attack: 4,
    imageUrl: "img/Cards/2.png",
  },
  {
    definitionId: 3,
    name: "Mirefang",
    nameRu: "Топяной охотник", 
    mana: 3,
    health: 4,
    attack: 3,
    imageUrl: "img/Cards/3.png",
  },
  {
    definitionId: 4,
    name: "Warden",
    nameRu: "Стражник пустошей", 
    mana: 2,
    health: 2,
    attack: 3,
    imageUrl: "img/Cards/4.png",
  },
  {
    definitionId: 5,
    name: "Dryad",
    nameRu: "Древесная дева", 
    mana: 4,
    health: 3,
    attack: 6,
    imageUrl: "img/Cards/5.png",
  },
  {
    definitionId: 6,
    name: "Enchantress",
    nameRu: "Лесная чародейка", 
    mana: 5,
    health: 3,
    attack: 7,
    imageUrl: "img/Cards/6.png",
  },
  {
    definitionId: 7,
    name: "Sylph",
    nameRu: "Древесная сильфида", 
    mana: 6,
    health: 7,
    attack: 5,
    type: "taunt",
    imageUrl: "img/Cards/7.png",
  },
  {
    definitionId: 8,
    name: "Siren",
    nameRu: "Сирена", 
    mana: 1,
    health: 2,
    attack: 1,
    imageUrl: "img/Cards/8.png",
  },
  {
    definitionId: 9,
    name: "Lich",
    nameRu: "Король Лич", 
    mana: 5,
    health: 5,
    attack: 5,
    imageUrl: "img/Cards/9.png",
  },
  {
    definitionId: 10,
    name: "Alchemist",
    nameRu: "Травник-алхимик", 
    mana: 1,
    health: 1,
    attack: 1,
    imageUrl: "img/Cards/10.png",
  },
  {
    definitionId: 11,
    name: "Brawler",
    nameRu: "Хмельной снеговик", 
    mana: 5,
    health: 6,
    attack: 4,
    type: "taunt",
    imageUrl: "img/Cards/11.png",
  },
  {
    definitionId: 12,
    name: "Morrigan",
    nameRu: "Прекрасная Морриган", 
    mana: 3,
    health: 3,
    attack: 4,
    imageUrl: "img/Cards/12.png",
  },
  {
    definitionId: 13,
    name: "Behemoth",
    nameRu: "Пустынный ящер", 
    mana: 3,
    health: 2,
    attack: 5,
    imageUrl: "img/Cards/13.png",
  },
  {
    definitionId: 14,
    name: "Assassin",
    nameRu: "Ночной клинок", 
    mana: 2,
    health: 3,
    attack: 2,
    imageUrl: "img/Cards/14.png",
  },
  {
    definitionId: 15,
    name: "Tortoise",
    nameRu: "Панцирный гигант", 
    mana: 2,
    health: 2,
    attack: 2,
    imageUrl: "img/Cards/15.png",
  },
  {
    definitionId: 16,
    name: "Temptress",
    nameRu: "Змеиная искусительница", 
    mana: 3,
    health: 6,
    attack: 1,
    type: "taunt",
    imageUrl: "img/Cards/16.png",
  },
  {
    definitionId: 17,
    name: "Brute",
    nameRu: "Горный громила", 
    mana: 6,
    health: 3,
    attack: 8,
    imageUrl: "img/Cards/17.png",
  },
  {
    definitionId: 18,
    name: "Sage",
    nameRu: "Магистр зари", 
    mana: 5,
    health: 4,
    attack: 6,
    imageUrl: "img/Cards/18.png",
  },
  {
    definitionId: 19,
    name: "Treant",
    nameRu: "Древень-странник", 
    mana: 4,
    health: 6,
    attack: 3,
    type: "taunt",
    imageUrl: "img/Cards/19.png",
  },
  {
    definitionId: 20,
    name: "Warboss",
    nameRu: "Орочий вожак", 
    mana: 2,
    health: 3,
    attack: 2,
    imageUrl: "img/Cards/20.png",
  },
  {
    definitionId: 21,
    name: "Weaver",
    nameRu: "Ткач судеб", 
    mana: 3,
    health: 5,
    attack: 2,
    type: "taunt",
    imageUrl: "img/Cards/21.png",
  },
  {
    definitionId: 22,
    name: "Cerberus",
    nameRu: "Призрачный цербер", 
    mana: 1,
    health: 1,
    attack: 2,
    imageUrl: "img/Cards/22.png",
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
