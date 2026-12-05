import { cn } from "@/lib/cn";

/**
 * GRIHA ROOPAM mark, traced as clean strokes: a pitched roofline with chimney
 * and four-pane window whose right eave runs out into a key. Strokes use
 * `pathLength=1` so they can be drawn on with a single dash offset.
 */
export function LogoMark({
  className,
  title = "Griha Roopam",
  drawClass,
}: {
  className?: string;
  title?: string;
  /** Class added to every drawable stroke (the preloader animates these). */
  drawClass?: string;
}) {
  return (
    <svg
      viewBox="0 0 340 132"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={title}
      className={className}
    >
      <g stroke="currentColor" strokeLinejoin="miter" strokeLinecap="square">
        {/* roofline: left eave → ridge → right eave meeting the key shaft */}
        <path
          className={drawClass}
          pathLength={1}
          d="M16 106 L134 22 L222 88"
          strokeWidth={13}
        />
        {/* chimney */}
        <path className={drawClass} pathLength={1} d="M44 78 V44 H62 V66" strokeWidth={9} />
        {/* key shaft with bit */}
        <path
          className={drawClass}
          pathLength={1}
          d="M214 95 H318 L330 103 L318 111 H214"
          strokeWidth={8}
        />
      </g>
      <g fill="currentColor" data-logo-fill="">
        {/* key teeth */}
        <rect x="246" y="111" width="11" height="11" />
        <rect x="266" y="111" width="11" height="11" />
        <rect x="286" y="111" width="11" height="11" />
        {/* four-pane window */}
        <rect x="84" y="86" width="14" height="14" />
        <rect x="102" y="86" width="14" height="14" />
        <rect x="84" y="104" width="14" height="14" />
        <rect x="102" y="104" width="14" height="14" />
      </g>
    </svg>
  );
}

export default function Logo({
  className,
  markClassName,
  wordmarkClassName,
  showWordmark = true,
  brandName = "Griha Roopam",
}: {
  className?: string;
  markClassName?: string;
  wordmarkClassName?: string;
  showWordmark?: boolean;
  brandName?: string;
}) {
  return (
    <span className={cn("inline-flex flex-col items-center leading-none text-gold", className)}>
      <LogoMark className={cn("h-8 w-auto", markClassName)} title={brandName} />
      {showWordmark ? (
        <span
          className={cn(
            "mt-1.5 pl-[0.42em] text-[10px] font-semibold uppercase tracking-[0.42em]",
            wordmarkClassName,
          )}
        >
          {brandName}
        </span>
      ) : null}
    </span>
  );
}
