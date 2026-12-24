import { useMultiplayerStore } from "../../store/multiplayer/multiplayer.store";
import { Button } from "../../components/ui/button/Button";
import { copyToClipboard } from "../../utils/clipboard";
import { Copy } from "lucide-react";
import { useNotificationStore } from '../../store/notification/notification.store';

export function WaitingRoom() {
  const room = useMultiplayerStore((state) => state.room);
  const showNotification = useNotificationStore(state=>state.show)

  const handleCopy = async () => {
    if (!room?.roomCode) return;
    await copyToClipboard(room.roomCode);
    showNotification("Код комнаты скопирован!", 'info', 1000);
  };

  const className =
    "w-2/3 text-5xl font-bold text-[#f9edd0] text-center text-shadow-[8px_8px_4px_rgba(0,0,0,0.8)]";
  return (
    <div className="flex items-center flex-col gap-4 justify-center h-screen">
      <div className={className}>Комната создана!</div>
      <div className={className}>
        Код комнаты:{" "}
        <span className="text-white flex items-start justify-center">
          {room?.roomCode}
          <Button
            variant="secondary"
            onClick={handleCopy}
            className="text-xl py-1 px-1 bg-white mt-2"
          >
            <Copy size={16}></Copy>
          </Button>
        </span>
      </div>
      <div className={className}>
        Отправьте этот код другу. <br /> Ожидаем второго игрока...
      </div>
    </div>
  );
}
