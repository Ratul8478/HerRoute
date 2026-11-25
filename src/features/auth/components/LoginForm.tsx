"use client";

import { useState } from "react";
import Link from "next/link";
import { Shield, Lock, Mail, Loader2, AlertCircle, Sparkles, UserCheck, ShieldAlert } from "lucide-react";
import { signInAction } from "../actions";
import { sanitizeRedirectUrl } from "@/lib/security/redirect";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const getPostLoginDestination = () => {
    if (typeof window === "undefined") return "/dashboard";
    const params = new URLSearchParams(window.location.search);
    return sanitizeRedirectUrl(params.get("next"), "/dashboard");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const res = await signInAction({ email, password });
      if (!res.success) {
        setErrorMessage(res.error.message);
        setIsLoading(false);
      } else {
        window.location.href = getPostLoginDestination();
      }
    } catch {
      setErrorMessage("An unexpected network error occurred. Please try again.");
      setIsLoading(false);
    }
  };

  const handleQuickLogin = async (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const res = await signInAction({ email: demoEmail, password: demoPass });
      if (!res.success) {
        setErrorMessage(res.error.message);
        setIsLoading(false);
      } else {
        window.location.href = getPostLoginDestination();
      }
    } catch {
      setErrorMessage("Could not sign in with demo credentials. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md p-8 rounded-3xl bg-gray-900/90 border border-gray-800 shadow-2xl backdrop-blur">
      <div className="flex flex-col items-center text-center mb-6">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-600 to-rose-800 flex items-center justify-center shadow-lg shadow-rose-950/60 mb-4">
          <Shield className="w-6 h-6 text-white" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Welcome Back</h1>
        <p className="text-sm text-gray-400 mt-1">Sign in to your HerRoute safety portal</p>
      </div>

      {/* 1-Tap Quick Demo Login Section */}
      <div className="mb-6 p-3.5 rounded-2xl bg-gradient-to-br from-rose-950/40 via-gray-950 to-gray-900 border border-rose-900/40 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-rose-400" />
            1-Tap Demo Access
          </span>
          <span className="text-[10px] uppercase font-mono tracking-wider text-gray-400 bg-gray-800/80 px-2 py-0.5 rounded-md">
            Instant Login
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            disabled={isLoading}
            onClick={() => handleQuickLogin("traveler@herroute.in", "SafePassword123!")}
            className="p-2.5 rounded-xl bg-gray-800/80 hover:bg-gray-700/80 border border-gray-700 text-left transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <UserCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <div className="overflow-hidden">
              <div className="text-xs font-bold text-white truncate">Solo Traveler</div>
              <div className="text-[10px] text-gray-400 truncate">Priya Sharma</div>
            </div>
          </button>

          <button
            type="button"
            disabled={isLoading}
            onClick={() => handleQuickLogin("admin@herroute.in", "AdminSafe123!")}
            className="p-2.5 rounded-xl bg-gray-800/80 hover:bg-gray-700/80 border border-gray-700 text-left transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
            <div className="overflow-hidden">
              <div className="text-xs font-bold text-white truncate">Safety Admin</div>
              <div className="text-[10px] text-gray-400 truncate">ACP Meera Roy</div>
            </div>
          </button>
        </div>
      </div>

      {errorMessage && (
        <div className="p-3.5 mb-6 rounded-xl bg-rose-950/40 border border-rose-800/50 text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-1.5">Email Address</label>
          <div className="relative">
            <Mail className="w-4 h-4 text-gray-500 absolute left-3.5 top-3.5 pointer-events-none" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-950 border border-gray-800 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-rose-500 transition"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-gray-300">Password</label>
            <Link
              href="/forgot-password"
              className="text-xs text-rose-400 hover:text-rose-300 transition"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-gray-500 absolute left-3.5 top-3.5 pointer-events-none" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-950 border border-gray-800 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-rose-500 transition"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full mt-2 py-3 rounded-xl bg-rose-700 hover:bg-rose-600 disabled:opacity-50 text-white font-semibold text-sm shadow-lg shadow-rose-950/60 transition flex items-center justify-center gap-2 cursor-pointer"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Signing In...
            </>
          ) : (
            "Sign In"
          )}
        </button>
      </form>

      <div className="mt-6 text-center text-xs text-gray-400">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="text-rose-400 font-semibold hover:text-rose-300 transition">
          Create an account
        </Link>
      </div>
    </div>
  );
}
