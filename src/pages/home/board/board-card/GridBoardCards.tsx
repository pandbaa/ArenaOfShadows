import type { ClientCard } from "../../../../../shared/protocol";
import { BoardCard } from "./BoardCard";
import cn from 'clsx'

interface Props {
  deck: ClientCard[];
  isPlayer: boolean
}

export function GridBoardCards({ deck, isPlayer }: Props) {
  return (
    <div className={cn("absolute left-0 flex h-56 w-full justify-center gap-1 px-10",{
      'top-1 items-start': isPlayer,
      'bottom-1 items-end': !isPlayer
    })}>
      {deck
        .map((card) => (
          <BoardCard key={card.id} card={card} isPlayer={isPlayer}/>
        ))}
    </div>
  );
}
