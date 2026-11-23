import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#090D16] text-gray-100 p-4 sm:p-6">
      <div className="max-w-6xl mx-auto w-full flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-gray-400 hover:text-white transition py-2 px-3 rounded-lg hover:bg-gray-900"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>
      </div>

      <div className="flex items-center justify-center py-8">
        {children}
      </div>

      <div className="text-center text-xs text-gray-500 py-4">
        Protected by India DPDP Act Standards • 256-bit Encryption
      </div>
    </div>
  );
}
