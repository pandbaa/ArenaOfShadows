import { motion } from "framer-motion";
import cn from "clsx";
import { useEnemyTarget } from "./useEnemyTarget";
import { useSelectAttacker } from "../../../../store/game/select-attacker";
import { DamageList } from "../../DamageList";
import type { ClientCard } from "../../../../../shared/protocol";
import { useMultiplayerStore } from "../../../../store/multiplayer/multiplayer.store";
//import {CardMark} from '../../CardMark'
import { CardMarkList } from '../../CardMarkList'

interface Props {
  card: ClientCard;
  isPlayer: boolean;
}

export function BoardCard({ card, isPlayer }: Props) {
  const { handleSelectTarget } = useEnemyTarget();
  const { setCardAttackerId, cardAttackerId } = useSelectAttacker();
  const {returnCard, game} = useMultiplayerStore()

  const handleClick = (cardId: string) => {
    if (game?.currentTurn !== game?.mySeat) return;

    if (isPlayer) {
      if (card.canAttack) {
        setCardAttackerId(cardId);
      } else if (card.playedThisTurn) {
        returnCard(cardId);
      }
    } else {
      handleSelectTarget(cardId);
    }
  };

  const isPlayerSelectAttacker = isPlayer && cardAttackerId === card.id;
  const markCount = Math.max(0, card.maxHealth - card.health);

  return (
    <motion.button
      className={cn("h-34 w-24 shrink-0 shadow-2xl mx-1 relative", {
        "border-2 cursor-pointer border-[#1D9942]":
          card.canAttack &&
          !isPlayerSelectAttacker &&
          isPlayer &&
          game?.currentTurn === game?.mySeat,
        "border-2 border-[#C7C40F]": isPlayerSelectAttacker,
        "border-2 border-[#C90819]": !isPlayer && cardAttackerId,
        "cursor-default": game?.currentTurn !== game?.mySeat,
      })}
      initial={{ scale: 0.9, rotate: -15, y: 100, opacity: 0 }}
      animate={{ scale: 1, rotate: 0, y: 0, opacity: 1 }}
      transition={{
        type: "spring" as const,
        stiffness: 150,
        damping: 20,
        mass: 2,
      }}
      onClick={() => handleClick(card.id)}
    >
      <img src={card.imageUrl} alt={card.name} />
      <CardMarkList cardId={card.id} count={markCount}/>
      <DamageList id={card.id} isRight />
    </motion.button>
  );
}
