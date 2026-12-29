//import type { ICard } from "../../../types/card.types";
import type {ClientCard } from "../../../../shared/protocol";
import cn from "clsx";
import { motion } from "framer-motion";
import type { MotionProps } from "framer-motion";
import { useMultiplayerStore } from "../../../store/multiplayer/multiplayer.store";
import {BadgeCard} from "../../../components/ui/BadgeCard"

interface Props {
  card?: ClientCard;
  onClick?: () => void;
  isDisabled?: boolean;
  isHided?: boolean;
  index: number;
  arrayLen: number;
}

export function HandCard({
  card,
  onClick,
  isDisabled,
  isHided,
  index,
  arrayLen,
}: Props) {
  const {game} = useMultiplayerStore()
  const isDisabledButton =
    isDisabled || (game?.mySeat!==game?.currentTurn && !isHided);
  const isInteractive = !isHided && !isDisabledButton;

  const getStyleRotation = (
    index: number,
    total: number,
    isPlayer?: boolean,
  ): MotionProps => {
    const middle = (total - 1) / 2;
    const rotate = (index - middle) * 10 * (isPlayer ? 1 : -1);
    const translateY =
      Math.pow(Math.abs(index - middle), 2) * 7 * (isPlayer ? 1 : -1);

    return {
      initial: { scale: 1, y: 0, zIndex: 0, rotate: 0 },
      animate: { rotate, y: translateY },
      whileHover:
        isPlayer && isInteractive
          ? { scale: 1.2, zIndex: 10, y: translateY - 105 }
          : {},
      transition: { type: "spring" as const, stiffness: 300, damping: 40 },
    };
  };

  return (
    <motion.button
      className={cn(
        "h-26 w-18 inline-block -ml-5 will-change-transform relative rounded",
        {
          "cursor-pointer": isInteractive,
        },
      )}
      onClick={onClick}
      disabled={isDisabledButton}
      {...getStyleRotation(index, arrayLen, !isHided)}
    >
      {isDisabledButton && (
        <div className="absolute w-full top-0 left-0 h-full bg-black/60 z-4 rounded" />
      )}
      <img
        src={isHided ? `${import.meta.env.BASE_URL}img/Cards/cardback.png` : `${import.meta.env.BASE_URL}${card?.imageUrl}`}
        alt={isHided ? "HiddenCard" : card?.name}
      />
      <BadgeCard card={card} />
    </motion.button>
  );
}