import { Button } from "../../../components/ui/button/Button";
import { useMultiplayerStore } from "../../../store/multiplayer/multiplayer.store";

export function EndTurnButton() {
  const { game, endTurn, isActionPending } = useMultiplayerStore();
  const isOpponentTurn = game?.currentTurn !== game?.mySeat;

  return (
    <Button
      variant="primary"
      onClick={isOpponentTurn ? ()=>null : endTurn}
      className="absolute right-2 z-10"
      disabled={isOpponentTurn || isActionPending}
      style={{
        top: "-40px",
      }}
    >
      Конец хода
    </Button>
  );
}
