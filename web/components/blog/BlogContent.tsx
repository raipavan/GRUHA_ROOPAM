import type { ReactNode } from "react";

function renderInline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).filter(Boolean);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-chocolate">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return (
        <em key={idx} className="italic text-gold-deep">
          {part.slice(1, -1)}
        </em>
      );
    }
    return part;
  });
}

export default function BlogContent({ content }: { content: string }) {
  const blocks = content
    .split(/\r?\n\r?\n/)
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <div className="space-y-6 text-[16px] leading-[1.8] text-chocolate/85">
      {blocks.map((block, index) => {
        if (block.startsWith("## ")) {
          return (
            <h2
              key={index}
              className="pt-6 font-display text-[clamp(1.6rem,1.2rem+1.2vw,2.4rem)] font-light leading-[1.12] tracking-[-0.02em] text-chocolate"
            >
              {renderInline(block.slice(3).trim())}
            </h2>
          );
        }

        if (block.startsWith("### ")) {
          return (
            <h3
              key={index}
              className="pt-4 font-display text-2xl font-light leading-[1.2] text-chocolate"
            >
              {renderInline(block.slice(4).trim())}
            </h3>
          );
        }

        if (block.startsWith("> ")) {
          const quote = block
            .split(/\r?\n/)
            .map((line) => line.replace(/^>\s?/, ""))
            .join(" ");
          return (
            <blockquote
              key={index}
              className="my-8 border-l-2 border-gold pl-6 font-display text-[clamp(1.25rem,1rem+0.8vw,1.7rem)] font-light italic leading-[1.45] text-chocolate"
            >
              {renderInline(quote)}
            </blockquote>
          );
        }

        const lines = block.split(/\r?\n/).map((line) => line.trim());
        if (lines.every((line) => line.startsWith("- ") || line.startsWith("* "))) {
          return (
            <ul key={index} className="space-y-2.5 border-y border-chocolate/10 py-5">
              {lines.map((line, i) => (
                <li key={i} className="flex items-baseline gap-3 text-[15px] leading-relaxed">
                  <span className="spec-label text-gold-deep">{String(i + 1).padStart(2, "0")}</span>
                  <span>{renderInline(line.slice(2).trim())}</span>
                </li>
              ))}
            </ul>
          );
        }

        return <p key={index}>{renderInline(block.replace(/\r?\n/g, " "))}</p>;
      })}
    </div>
  );
}
