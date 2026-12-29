  import type { ClientCard } from "../../../shared/protocol";

  interface Props {
    card?: ClientCard;
  }

  const statClassName =
    "absolute -translate-x-1/2 -translate-y-1/2 leading-none text-[14.5cqw] text-white text-shadow-[0_1px_2px_rgba(0,0,0,1),0_0_4px_rgba(0,0,0,0.9)]";

  export function BadgeCard({ card }: Props) {
    return (
      <div
        className="@container pointer-events-none absolute inset-0 z-3 select-none"
        aria-hidden="true"
      >
        <span
          className="absolute left-0 w-[100%] text-center text-[12.5cqw] leading-none text-[#5a1a12] text-shadow-[0_1px_2px_rgba(255,255,255,1),0_0_2px_rgba(0,0,0,1)]"
          title={card?.name}
        >
          {card?.nameRu}
        </span>

        <span className={`${statClassName} left-[27.6%] top-[12%]`}>
          {card?.mana}
        </span>
        <span className={`${statClassName} left-1/2 top-[12.5%]`}>
          {card?.attack}
        </span>
        <span className={`${statClassName} left-[72.4%] top-[12%]`}>
          {card?.health}
        </span>
      </div>
    );
  }
