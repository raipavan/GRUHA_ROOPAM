import { accentParts } from "@/lib/showcase";

/** Renders CMS text where *wrapped words* are set in italic gold. */
export default function AccentText({ text, accentClass = "italic text-gold" }: { text: string; accentClass?: string }) {
  return (
    <>
      {accentParts(text).map((part, i) =>
        part.accent ? (
          <span key={i} className={accentClass}>
            {part.text}
          </span>
        ) : (
          <span key={i}>{part.text}</span>
        ),
      )}
    </>
  );
}
