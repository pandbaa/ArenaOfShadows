import { motion, useIsPresent } from "framer-motion";
import cn from "clsx";
import { useEnemyTarget } from "./useEnemyTarget";
import { useSelectAttacker } from "../../../../store/game/select-attacker";
import { DamageList } from "../../DamageList";
import type { ClientCard } from "../../../../../shared/protocol";
import { useMultiplayerStore } from "../../../../store/multiplayer/multiplayer.store";
import { BadgeCard } from "../../../../components/ui/BadgeCard";

interface Props {
  card: ClientCard;
  isPlayer: boolean;
}

export function BoardCard({ card, isPlayer }: Props) {
  const isPresent = useIsPresent();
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
  return (
    <motion.button
      className={cn("h-34 w-24 shrink-0 shadow-2xl mx-1 relative", {
        "border-2 cursor-pointer border-[#1D9942] rounded":
          card.canAttack &&
          !isPlayerSelectAttacker &&
          isPlayer &&
          game?.currentTurn === game?.mySeat,
        "border-2 border-[#C7C40F] rounded": isPlayerSelectAttacker && game?.currentTurn === game?.mySeat,
        "border-2 border-[#C90819] rounded": !isPlayer && cardAttackerId && game?.currentTurn === game?.mySeat,
        "cursor-default": game?.currentTurn !== game?.mySeat,
      })}
      initial={{ scale: 0.9, rotate: -15, y: 100, opacity: 0 }}
      animate={{ scale: 1, rotate: 0, y: 0, opacity: 1 }}
      variants={{
        defeated: (defeatedCardIds?: string[]) => {
          if (!defeatedCardIds?.includes(card.id)) return {};

          return {
            opacity: 0,
            scale: 0.65,
            y: 24,
            transition: { type: "tween", duration: 0.3, ease: "easeIn" },
          };
        },
      }}
      exit="defeated"
      transition={{
        type: "spring",
        stiffness: 150,
        damping: 20
      }}
      onClick={() => handleClick(card.id)}
      disabled={!isPresent}
    >
      <img
        className="h-full w-full"
        src={`${import.meta.env.BASE_URL}${card.imageUrl}`}
        alt={card.name}
      />
      <BadgeCard card={card} />
      <DamageList id={card.id} isRight />
    </motion.button>
  )
}
