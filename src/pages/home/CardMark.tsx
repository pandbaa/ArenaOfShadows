import { motion } from "framer-motion";

interface Props {
  isVisible: boolean;
}

export function CardMark({}: Props) {
  return (
    <motion.img
      src={`${import.meta.env.BASE_URL}img/mark.png`}
      alt=""
      className="h-6 w-6 drop-shadow-[0_0_8px_rgba(0,0,0,0.8)]"
      initial={{
        opacity: 0,
        scale: 0.2,
        rotate: -30,
      }}
      animate={{
        opacity: 1,
        scale: 1,
        rotate: 0,
      }}
      exit={{
        opacity: 0,
        scale: 1.5,
      }}
      transition={{
        type: "spring",
        stiffness: 300,
        damping: 15,
      }}
    />
  );
}