import { AnimatePresence } from "framer-motion";
import { CardMark } from "./CardMark";

interface Props {
  cardId: string;
  count: number;
}

export function CardMarkList({ cardId, count }: Props) {
  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex content-start justify-center flex-wrap gap-0 px-2 pt-7">
      <AnimatePresence>
        {Array.from({ length: count }, (_, index) => (
          <CardMark
            key={`${cardId}-mark-${index}`}
            isVisible={true}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}