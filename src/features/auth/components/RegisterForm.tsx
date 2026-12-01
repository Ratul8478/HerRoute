"use client";

import { useState } from "react";
import Link from "next/link";
import { Lock, Mail, User, Phone, Loader2, AlertCircle, Eye, EyeOff } from "lucide-react";
import { signUpAction } from "../actions";
import { BrandMark } from "@/components/layout/BrandMark";

export function RegisterForm() {
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setFieldErrors({});

    if (!consentAccepted) {
      setErrorMessage("Please accept the DPDP Privacy Notice before creating an account.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await signUpAction({
        displayName: displayName.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        password,
        consentAccepted: true,
      });

      if (!res.success) {
        setErrorMessage(res.error.message);
        if (res.error.fields) {
          setFieldErrors(res.error.fields);
        }
        setIsLoading(false);
      } else {
        window.location.assign("/dashboard");
      }
    } catch {
      setErrorMessage("An unexpected network error occurred. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[440px] p-7 sm:p-8 rounded-[16px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#0E4D52] shadow-[0_8px_24px_rgba(31,27,22,0.06)]">
      <div className="mb-6">
        <BrandMark href="" size="sm" />
        <h1 className="text-[24px] font-semibold tracking-[-0.02em] text-[#1F1B16] mt-4">
          Create your HerRoute account
        </h1>
        <p className="text-[14px] text-[#5E554A] mt-1">
          Set up scheduled check-ins and save trusted emergency contacts
        </p>
      </div>

      {errorMessage && (
        <div className="p-3 mb-5 rounded-[8px] bg-[#FDECEC] border border-[#D9382E]/30 text-[#9B271F] text-[13px] flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[13px] font-medium text-[#1F1B16] mb-1.5">
            Full name
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-[#0E4D52] absolute left-3 top-3 pointer-events-none" strokeWidth={1.5} />
            <input
              type="text"
              required
              autoComplete="name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Aarohi Sharma"
              className="w-full h-10 pl-9 pr-3.5 rounded-[8px] bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] text-[14px] text-[#1F1B16] placeholder-[#6E655A]/70 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#0E4D52] focus:ring-2 focus:ring-[#0E4D52]/15 transition-[border-color,box-shadow,background-color] duration-150"
            />
          </div>
          {fieldErrors.displayName?.[0] && (
            <p className="text-[12px] text-[#B91C1C] mt-1">{fieldErrors.displayName[0]}</p>
          )}
        </div>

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
              placeholder="aarohi@example.com"
              className="w-full h-10 pl-9 pr-3.5 rounded-[8px] bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] text-[14px] text-[#1F1B16] placeholder-[#6E655A]/70 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#0E4D52] focus:ring-2 focus:ring-[#0E4D52]/15 transition-[border-color,box-shadow,background-color] duration-150"
            />
          </div>
          {fieldErrors.email?.[0] && (
            <p className="text-[12px] text-[#B91C1C] mt-1">{fieldErrors.email[0]}</p>
          )}
        </div>

        <div>
          <label className="block text-[13px] font-medium text-[#1F1B16] mb-1.5">
            Mobile number <span className="text-[#6E655A] font-normal">(optional)</span>
          </label>
          <div className="relative">
            <Phone className="w-4 h-4 text-[#0E4D52] absolute left-3 top-3 pointer-events-none" strokeWidth={1.5} />
            <input
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full h-10 pl-9 pr-3.5 rounded-[8px] bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] text-[14px] text-[#1F1B16] placeholder-[#6E655A]/70 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#0E4D52] focus:ring-2 focus:ring-[#0E4D52]/15 transition-[border-color,box-shadow,background-color] duration-150"
            />
          </div>
          {fieldErrors.phone?.[0] ? (
            <p className="text-[12px] text-[#B91C1C] mt-1">{fieldErrors.phone[0]}</p>
          ) : (
            <span className="text-[12px] text-[#6E655A] mt-1 block">
              Used only for check-in alerts to trusted contacts and stored pseudonymized.
            </span>
          )}
        </div>

        <div>
          <label className="block text-[13px] font-medium text-[#1F1B16] mb-1.5">
            Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-[#0E4D52] absolute left-3 top-3 pointer-events-none" strokeWidth={1.5} />
            <input
              type={showPassword ? "text" : "password"}
              required
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters with uppercase and number"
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
          {fieldErrors.password?.[0] ? (
            <p className="text-[12px] text-[#B91C1C] mt-1">{fieldErrors.password[0]}</p>
          ) : (
            <span className="text-[12px] text-[#6E655A] mt-1 block">
              At least 8 characters, 1 uppercase letter, and 1 number.
            </span>
          )}
        </div>

        <div className="p-3.5 rounded-[10px] bg-[#E7F7EE] border border-[#15803D]/25">
          <label className="flex items-start gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={consentAccepted}
              onChange={(e) => setConsentAccepted(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded-[4px] border-[#15803D]/40 accent-[#15803D] cursor-pointer"
            />
            <span className="text-[12.5px] text-[#14532D] leading-[1.5]">
              I consent to HerRoute processing my safety profile under India&apos;s{" "}
              <strong className="font-semibold text-[#115E31]">DPDP Act, 2023</strong>. HerRoute is an informational platform and does not replace police dispatch.
            </span>
          </label>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full h-10 rounded-[8px] bg-[#0E4D52] hover:bg-[#09363A] disabled:opacity-50 text-[#FFFFFF] font-medium text-[14px] transition-[background-color,transform] duration-150 active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
              <span>Creating account</span>
            </>
          ) : (
            "Create account"
          )}
        </button>
      </form>

      <div className="mt-6 pt-5 border-t border-[rgba(31,27,22,0.08)] text-center text-[13px] text-[#5E554A]">
        Already have an account?{" "}
        <Link href="/login" className="text-[#0E4D52] font-semibold hover:text-[#D97706] transition-[color] duration-150">
          Sign in
        </Link>
      </div>
    </div>
  );
}
