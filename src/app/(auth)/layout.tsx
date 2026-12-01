import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandMark } from "@/components/layout/BrandMark";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F5EFE6] text-[#1F1B16]">
      <header className="w-full bg-[#0E4D52] border-b border-white/12 text-[#FDFBF7] px-4 sm:px-8">
        <div className="max-w-[1200px] mx-auto h-16 flex items-center justify-between">
          <BrandMark href="/" size="sm" variant="onDark" />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#D7F2EE] hover:text-[#FFFFFF] py-1.5 px-3 rounded-[8px] hover:bg-white/10 transition-[color,background-color] duration-150"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.6} />
            <span>Back to atlas</span>
          </Link>
        </div>
      </header>

      <div className="flex items-center justify-center py-10 px-4 sm:px-8">{children}</div>

      <div className="text-center text-[12px] text-[#5E554A] py-5 border-t border-[rgba(14,77,82,0.1)] bg-[#EAE3D7]">
        Data handling aligned with India DPDP Act, 2023 &middot; Salted cryptographic storage
      </div>
    </div>
  );
}
