"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, Loader2, AlertCircle, CheckCircle2, ArrowLeft } from "lucide-react";
import { resetPasswordAction } from "../actions";
import { BrandMark } from "@/components/layout/BrandMark";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const res = await resetPasswordAction({ email });
      if (!res.success) {
        setErrorMessage(res.error.message);
      } else {
        setIsSent(true);
      }
    } catch {
      setErrorMessage("An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[420px] p-7 sm:p-8 rounded-[16px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#0E4D52] shadow-[0_8px_24px_rgba(31,27,22,0.06)]">
      <div className="mb-6">
        <BrandMark href="" size="sm" />
        <h1 className="text-[24px] font-semibold tracking-[-0.02em] text-[#1F1B16] mt-4">
          Reset your password
        </h1>
        <p className="text-[14px] text-[#5E554A] mt-1">
          Enter your registered email to receive a recovery link
        </p>
      </div>

      {isSent ? (
        <div className="py-2 space-y-4">
          <div className="p-4 rounded-[12px] bg-[#E7F7EE] border border-[#15803D]/25 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" strokeWidth={1.5} />
            <div className="text-[13px] text-[#14532D] leading-[1.55]">
              <p className="font-semibold mb-1">Recovery instructions sent</p>
              <p className="text-[#14532D]/85">
                If an account exists for <strong className="text-[#115E31] font-semibold">{email}</strong>, password reset instructions will arrive shortly.
              </p>
            </div>
          </div>
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#0E4D52] hover:text-[#D97706] transition-[color] duration-150"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            <span>Back to sign in</span>
          </Link>
        </div>
      ) : (
        <>
          {errorMessage && (
            <div className="p-3 mb-5 rounded-[8px] bg-[#FDECEC] border border-[#D9382E]/30 text-[#9B271F] text-[13px] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[13px] font-medium text-[#1F1B16] mb-1.5">
                Registered email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#0E4D52] absolute left-3 top-3 pointer-events-none" strokeWidth={1.5} />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full h-10 pl-9 pr-3.5 rounded-[8px] bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] text-[14px] text-[#1F1B16] placeholder-[#6E655A]/70 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#0E4D52] focus:ring-2 focus:ring-[#0E4D52]/15 transition-[border-color,box-shadow,background-color] duration-150"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-10 rounded-[8px] bg-[#0E4D52] hover:bg-[#09363A] disabled:opacity-50 text-[#FFFFFF] font-medium text-[14px] transition-[background-color,transform] duration-150 active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
                  <span>Sending link</span>
                </>
              ) : (
                "Send reset link"
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[rgba(31,27,22,0.08)] text-center text-[13px] text-[#5E554A]">
            Remember your password?{" "}
            <Link href="/login" className="text-[#0E4D52] font-semibold hover:text-[#D97706] transition-[color] duration-150">
              Sign in
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
