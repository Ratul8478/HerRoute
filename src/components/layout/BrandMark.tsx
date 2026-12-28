import Link from "next/link";
import Image from "next/image";

interface BrandMarkProps {
  href?: string;
  size?: "sm" | "md";
  variant?: "light" | "onDark";
}

export function BrandMark({ href = "/", size = "md", variant = "light" }: BrandMarkProps) {
  const iconBox = size === "sm" ? "w-8 h-8" : "w-9 h-9";
  const text = size === "sm" ? "text-[16px]" : "text-[17px]";
  const isDarkBg = variant === "onDark";

  const content = (
    <span className="inline-flex items-center gap-2.5 select-none">
      <Image
        src="/icons/website-logo.png"
        alt="HerRoute logo"
        width={36}
        height={36}
        unoptimized
        className={`${iconBox} object-contain shrink-0 ${
          isDarkBg ? "drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]" : "drop-shadow-[0_1px_3px_rgba(14,77,82,0.18)]"
        }`}
      />
      <span
        className={`${text} font-semibold tracking-[-0.015em] leading-none ${
          isDarkBg ? "text-[#FDFBF7]" : "text-[#0E4D52]"
        }`}
      >
        Her
        <span className={isDarkBg ? "text-[#FCD34D]" : "text-[#B8332A]"}>Route</span>
      </span>
    </span>
  );

  if (!href) return content;

  return (
    <Link
      href={href}
      className="inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] rounded-[8px]"
    >
      {content}
    </Link>
  );
}
