import type { IHero, TPlayer } from "../../../../store/game/game.types";
import cn from "clsx";
import { Badge } from "../../../../components/ui/Badge";
import { MAX_HP } from "../../../../constants/game/core.constants";
import { useEnemyTarget } from "../board-card/useEnemyTarget";
import { useSelectAttacker } from "../../../../store/game/select-attacker";
import { DamageList } from "../../DamageList";
import { useMultiplayerStore } from "../../../../store/multiplayer/multiplayer.store";

interface Props {
  player: Omit<IHero, "deck">;
  typePlayer: TPlayer;
}

export function PlayerInfo({ player, typePlayer }: Props) {
  const { handleSelectTarget } = useEnemyTarget();
  const { cardAttackerId } = useSelectAttacker();
  const {game} = useMultiplayerStore()

  const opponentTaunt = game?.opponent.board.find(
    (card) => card.type === "taunt",
  );

  const isSelf = typePlayer === "player";
  const selfIsFirstPlayer = game?.mySeat === "seat1";
  const isFirstPlayerCharacter = isSelf ? selfIsFirstPlayer : !selfIsFirstPlayer;

  return (
    <button
      className={cn("absolute z-20 px-1 border-2 border-transparent", {
        "bottom-1.5 left-0": isSelf,
        "top-3 right-0": !isSelf,
        "cursor-pointer": !isSelf && game?.currentTurn===game?.mySeat,
        "!border-[#C90819] rounded":
          !isSelf && cardAttackerId && !opponentTaunt && game?.currentTurn===game?.mySeat,
      })}
      disabled={isSelf || game?.currentTurn!==game?.mySeat}
      onClick={() => (isSelf ? null : handleSelectTarget(undefined, true))}
    >
      <img
        width={150}
        className="drop-shadow-[0_0_20px_rgba(255,255,255,0.8)]"
        src={
          isFirstPlayerCharacter ? `${import.meta.env.BASE_URL}img/Heroes/Player.png` : `${import.meta.env.BASE_URL}img/Heroes/Opponent.png`
        }
        alt={typePlayer}
      />
      <div className="absolute left-1/2 -translate-x-1/2 -translate-y-3/4">
        <Badge value={player.health} maxValue={MAX_HP} color="red" />
      </div>
      <DamageList id={typePlayer} isRight={isSelf} />
    </button>
  );
}
