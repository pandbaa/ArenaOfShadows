import { Button } from "../../components/ui/button/Button";
import { Heading } from "../../components/ui/heading/Heading";
import { useState } from "react";
import { useMultiplayerStore } from "../../store/multiplayer/multiplayer.store";
import { RulesModal } from "../../components/ui/RulesModal";

export function WelcomeScreen() {
  const [playerName, setPlayerName] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [isRulesOpen, setIsRulesOpen] = useState(false);

  const createRoom = useMultiplayerStore((state) => state.createRoom);
  const isCreatingRoom = useMultiplayerStore((state) => state.isCreatingRoom);
  const isJoiningRoom = useMultiplayerStore((state) => state.isJoiningRoom);
  const joinRoom = useMultiplayerStore((state) => state.joinRoom);

  const isRequestPending = isCreatingRoom || isJoiningRoom;
  const canCreateRoom = Boolean(playerName) && !roomCode && !isRequestPending;
  const canJoinRoom =
    Boolean(playerName) && Boolean(roomCode) && !isRequestPending;

  return (
    <div className="flex items-center flex-col gap-4 justify-center h-screen">
      <Heading>АРЕНА ЗАБЫТЫХ ТЕНЕЙ</Heading>
      <input
        type="text"
        name="playerName"
        value={playerName}
        onChange={(event) => {
          setPlayerName(event.target.value);
        }}
        placeholder="Введите имя"
        minLength={1}
        maxLength={30}
        disabled={isCreatingRoom}
        className="
            w-64 rounded-lg border-2 border-[#826f54] 
            bg-[#f9edd0] px-4 py-3 text-xl text-black
          "
      />
      <Button
        disabled={!canCreateRoom}
        onClick={() => createRoom(playerName)}
        className="w-64"
      >
        {isCreatingRoom ? "Создаём комнату..." : "Создать игру"}
      </Button>
      <input
        type="text"
        name="roomCode"
        value={roomCode}
        onChange={(event) => {
          setRoomCode(event.target.value);
        }}
        placeholder="Введите код комнаты"
        minLength={1}
        maxLength={30}
        disabled={isJoiningRoom}
        className="
            w-64 rounded-lg border-2 border-[#826f54] 
            bg-[#f9edd0] px-4 py-3 text-xl text-black
          "
      />
      <Button
        disabled={!canJoinRoom}
        onClick={() => joinRoom(roomCode, playerName)}
        className="w-64"
      >
        {isJoiningRoom ? "Подключаемся..." : "Присоединиться"}
      </Button>
      <Button
        onClick={() => {
          setIsRulesOpen(true);
        }}
        className="w-64"
      >
        Правила
      </Button>
      <RulesModal isOpen={isRulesOpen} onClose={() => setIsRulesOpen(false)} />
    </div>
  );
}
