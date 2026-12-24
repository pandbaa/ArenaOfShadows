import { GameBoard } from "./board/GameBoard";
import { WelcomeScreen } from "./WelcomeScreen";
import { WaitingRoom } from "./WaitingRoom";
import { Notification } from "../../components/ui/notification/Notification";
import {useMultiplayerStore} from '../../../src/store/multiplayer/multiplayer.store.ts'

function Home() {
  const room = useMultiplayerStore((state) => state.room);
  const game = useMultiplayerStore((state) => state.game);

  return (
    <main>
      <Notification />
      {game ? <GameBoard /> : room?.status === "waiting" ? <WaitingRoom /> : <WelcomeScreen />}
    </main>
  );
}

export default Home;
