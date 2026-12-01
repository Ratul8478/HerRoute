import Link from "next/link";

interface BrandMarkProps {
  href?: string;
  size?: "sm" | "md";
  variant?: "light" | "onDark";
}

export function BrandMark({ href = "/", size = "md", variant = "light" }: BrandMarkProps) {
  const box = size === "sm" ? "w-7 h-7" : "w-8 h-8";
  const text = size === "sm" ? "text-[16px]" : "text-[17px]";
  const isDarkBg = variant === "onDark";

  const content = (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`${box} rounded-[8px] flex items-center justify-center shrink-0 border ${
          isDarkBg
            ? "bg-[#09363A] border-white/15"
            : "bg-[#FFFFFF] border-[rgba(14,77,82,0.18)]"
        }`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="w-4 h-4">
          <path
            d="M12 2.5L19.5 5.8C19.5 13.6 12 21.5 12 21.5C12 21.5 4.5 13.6 4.5 5.8Z"
            fill={isDarkBg ? "#F59E0B" : "#B8332A"}
          />
          <circle cx="12" cy="10.5" r="2.2" fill={isDarkBg ? "#09363A" : "#FFFFFF"} />
        </svg>
      </span>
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
