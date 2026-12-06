import { cn } from "@/lib/cn";

export function LogoMark({
  className,
  title = "Griha Roopam",
}: {
  className?: string;
  title?: string;
}) {
  return (
    <img
      src="/images/logo-mark-gold.png"
      alt={title}
      className={cn("h-8 w-auto object-contain", className)}
    />
  );
}

export default function Logo({
  variant = "dark",
  src,
  brandName = "Griha Roopam",
  className,
}: {
  variant?: "dark" | "light";
  src?: string;
  brandName?: string;
  className?: string;
}) {
  const imgSrc =
    src || (variant === "light" ? "/images/logo-light-bg.png" : "/images/logo-gold.png");

  return (
    <img
      src={imgSrc}
      alt={brandName}
      className={cn("h-9 w-auto object-contain md:h-11", className)}
    />
  );
}
