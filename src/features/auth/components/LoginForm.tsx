"use client";

import { useState } from "react";
import Link from "next/link";
import { Lock, Mail, Loader2, AlertCircle, UserCheck, Eye, EyeOff } from "lucide-react";
import { signInAction, demoTravelerSignInAction } from "../actions";
import { sanitizeRedirectUrl } from "@/lib/security/redirect";
import { BrandMark } from "@/components/layout/BrandMark";

export function LoginForm({ enableDemo = false }: { enableDemo?: boolean }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const getPostLoginDestination = () => {
    if (typeof window === "undefined") return "/dashboard";
    const params = new URLSearchParams(window.location.search);
    return sanitizeRedirectUrl(params.get("next"), "/dashboard");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setFieldErrors({});
    setIsLoading(true);

    try {
      const res = await signInAction({ email: email.trim(), password });
      if (!res.success) {
        setErrorMessage(res.error.message);
        if (res.error.fields) {
          setFieldErrors(res.error.fields);
        }
        setIsLoading(false);
      } else {
        window.location.assign(getPostLoginDestination());
      }
    } catch {
      setErrorMessage("An unexpected network error occurred. Please try again.");
      setIsLoading(false);
    }
  };

  const handleQuickDemoTraveler = async () => {
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const res = await demoTravelerSignInAction();
      if (!res.success) {
        setErrorMessage(res.error.message);
        setIsLoading(false);
      } else {
        window.location.href = getPostLoginDestination();
      }
    } catch {
      setErrorMessage("Could not sign in with preview account. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[420px] p-7 sm:p-8 rounded-[16px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#0E4D52] shadow-[0_8px_24px_rgba(31,27,22,0.06)]">
      <div className="mb-6">
        <BrandMark href="" size="sm" />
        <h1 className="text-[24px] font-semibold tracking-[-0.02em] text-[#1F1B16] mt-4">
          Sign in to HerRoute
        </h1>
        <p className="text-[14px] text-[#5E554A] mt-1">
          Access your itineraries, scheduled check-ins, and saved trusted contacts
        </p>
      </div>

      {enableDemo && (
        <div className="mb-6 p-3.5 rounded-[12px] bg-[#E6F4F4] border border-[#0F6D72]/25 space-y-2.5">
          <div className="flex items-center justify-between text-[12px]">
            <span className="font-semibold text-[#0E4D52]">Preview account access</span>
            <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-[#FFFFFF] text-[#0E4D52] border border-[#0F6D72]/20">
              Local preview
            </span>
          </div>

          <button
            type="button"
            disabled={isLoading}
            onClick={handleQuickDemoTraveler}
            className="w-full p-2.5 rounded-[8px] bg-[#FFFFFF] hover:bg-[#E7F7EE] border border-[#0F6D72]/20 text-left transition-[background-color,border-color] duration-150 flex items-center gap-2.5 cursor-pointer disabled:opacity-50"
          >
            <div className="w-8 h-8 rounded-[8px] bg-[#E7F7EE] text-[#15803D] flex items-center justify-center shrink-0">
              <UserCheck className="w-4 h-4" strokeWidth={1.6} />
            </div>
            <div className="min-w-0">
              <div className="text-[13px] font-semibold text-[#1F1B16] truncate">
                Continue as Demo Traveler
              </div>
              <div className="text-[12px] text-[#5E554A] truncate">
                Standard non-admin preview session
              </div>
            </div>
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="p-3 mb-5 rounded-[8px] bg-[#FDECEC] border border-[#D9382E]/30 text-[#9B271F] text-[13px] flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[13px] font-medium text-[#1F1B16] mb-1.5">
            Email address
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-[#0E4D52] absolute left-3 top-3 pointer-events-none" strokeWidth={1.5} />
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full h-10 pl-9 pr-3.5 rounded-[8px] bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] text-[14px] text-[#1F1B16] placeholder-[#6E655A]/70 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#0E4D52] focus:ring-2 focus:ring-[#0E4D52]/15 transition-[border-color,box-shadow,background-color] duration-150"
            />
          </div>
          {fieldErrors.email?.[0] && (
            <p className="text-[12px] text-[#B91C1C] mt-1">{fieldErrors.email[0]}</p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[13px] font-medium text-[#1F1B16]">Password</label>
            <Link
              href="/forgot-password"
              className="text-[12.5px] font-medium text-[#0E4D52] hover:text-[#D97706] transition-[color] duration-150"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-[#0E4D52] absolute left-3 top-3 pointer-events-none" strokeWidth={1.5} />
            <input
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full h-10 pl-9 pr-10 rounded-[8px] bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] text-[14px] text-[#1F1B16] placeholder-[#6E655A]/70 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#0E4D52] focus:ring-2 focus:ring-[#0E4D52]/15 transition-[border-color,box-shadow,background-color] duration-150"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2.5 top-2.5 p-1 text-[#5E554A] hover:text-[#0E4D52] cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" strokeWidth={1.5} />
              ) : (
                <Eye className="w-4 h-4" strokeWidth={1.5} />
              )}
            </button>
          </div>
          {fieldErrors.password?.[0] && (
            <p className="text-[12px] text-[#B91C1C] mt-1">{fieldErrors.password[0]}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full h-10 rounded-[8px] bg-[#0E4D52] hover:bg-[#09363A] disabled:opacity-50 text-[#FFFFFF] font-medium text-[14px] transition-[background-color,transform] duration-150 active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
              <span>Signing in</span>
            </>
          ) : (
            "Sign in"
          )}
        </button>
      </form>

      <div className="mt-6 pt-5 border-t border-[rgba(31,27,22,0.08)] text-center text-[13px] text-[#5E554A]">
        New to HerRoute?{" "}
        <Link href="/register" className="text-[#0E4D52] font-semibold hover:text-[#D97706] transition-[color] duration-150">
          Create account
        </Link>
      </div>
    </div>
  );
}
