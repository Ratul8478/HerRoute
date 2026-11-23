import Link from "next/link";
import { AlertCircle, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-[#090D16] text-white text-center">
      <div className="w-16 h-16 rounded-2xl bg-rose-950/50 border border-rose-800/40 flex items-center justify-center mb-6 text-rose-500">
        <AlertCircle className="w-8 h-8" />
      </div>
      <h1 className="text-3xl font-bold mb-2">Page Not Found</h1>
      <p className="text-sm text-gray-400 max-w-sm mb-6">
        The travel safety resource or page you are looking for does not exist or has been relocated.
      </p>
      <Link
        href="/"
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-700 hover:bg-rose-600 text-white text-sm font-semibold transition"
      >
        <Home className="w-4 h-4" /> Return to Safety Hub
      </Link>
    </div>
  );
}
