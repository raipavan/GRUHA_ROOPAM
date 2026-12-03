const words = ["Design", "Build", "Interior", "Handover", "Belong"];

export default function Marquee() {
  const row = [...words, ...words, ...words];
  return (
    <div className="overflow-hidden border-y border-line-light bg-chocolate py-4">
      <div className="flex w-max animate-marquee items-center gap-8 whitespace-nowrap">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex items-center gap-8">
            {row.map((word, index) => (
              <span key={`${copy}-${index}`} className="flex items-center gap-8">
                <span className="text-[11px] uppercase tracking-[0.3em] text-ivory/80">
                  {word}
                </span>
                <span className="h-1 w-1 rounded-full bg-gold" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
