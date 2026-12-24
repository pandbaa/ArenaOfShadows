import { useGameStore } from "../../../../store/game/game.store";
import { useSelectAttacker } from "../../../../store/game/select-attacker";
import { useMultiplayerStore } from "../../../../store/multiplayer/multiplayer.store";

export function useEnemyTarget() {
  /* const { attackCard, attackHero, currentTurn } = useGameStore(); */
  const { cardAttackerId, setCardAttackerId } = useSelectAttacker();
  const { game, attackHero, attackCard } = useMultiplayerStore();

  const handleSelectTarget = (targetId?: string, isHero = false) => {
    if (!cardAttackerId) return;
    if (game?.currentTurn !== game?.mySeat) return;

    if (isHero) {
      attackHero(cardAttackerId);
    } else if (targetId) {
      attackCard(cardAttackerId, targetId);
    }
    setCardAttackerId(null);
  };

  return { handleSelectTarget };
}
