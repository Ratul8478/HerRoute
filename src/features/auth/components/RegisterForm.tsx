"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Shield, Lock, Mail, User, Phone, Loader2, AlertCircle, CheckCircle } from "lucide-react";
import { signUpAction } from "../actions";

export function RegisterForm() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!consentAccepted) {
      setErrorMessage("You must accept the DPDP Privacy Notice to register.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await signUpAction({
        displayName,
        email,
        phone: phone || undefined,
        password,
        consentAccepted: true,
      });

      if (!res.success) {
        setErrorMessage(res.error.message);
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setErrorMessage("An unexpected network error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md p-8 rounded-3xl bg-gray-900/90 border border-gray-800 shadow-2xl backdrop-blur">
      <div className="flex flex-col items-center text-center mb-8">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-600 to-rose-800 flex items-center justify-center shadow-lg shadow-rose-950/60 mb-4">
          <Shield className="w-6 h-6 text-white" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Join HerRoute</h1>
        <p className="text-sm text-gray-400 mt-1">Travel safely across India with trusted intelligence</p>
      </div>

      {errorMessage && (
        <div className="p-3.5 mb-6 rounded-xl bg-rose-950/40 border border-rose-800/50 text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-1.5">Full Name / Display Name</label>
          <div className="relative">
            <User className="w-4 h-4 text-gray-500 absolute left-3.5 top-3.5 pointer-events-none" />
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Aarohi Sharma"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-950 border border-gray-800 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-rose-500 transition"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-1.5">Email Address</label>
          <div className="relative">
            <Mail className="w-4 h-4 text-gray-500 absolute left-3.5 top-3.5 pointer-events-none" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="aarohi@example.com"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-950 border border-gray-800 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-rose-500 transition"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-1.5">Mobile Number (Optional)</label>
          <div className="relative">
            <Phone className="w-4 h-4 text-gray-500 absolute left-3.5 top-3.5 pointer-events-none" />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-950 border border-gray-800 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-rose-500 transition"
            />
          </div>
          <span className="text-[11px] text-gray-500 mt-1 block">Used only for check-in alerts to trusted contacts. Stored hashed.</span>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-1.5">Password</label>
          <div className="relative">
            <Lock className="w-4 h-4 text-gray-500 absolute left-3.5 top-3.5 pointer-events-none" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min. 8 characters (1 uppercase, 1 number)"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-950 border border-gray-800 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-rose-500 transition"
            />
          </div>
        </div>

        {/* DPDP Explicit Consent Checkbox */}
        <div className="p-3.5 rounded-xl bg-gray-950/80 border border-gray-800/80">
          <label className="flex items-start gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={consentAccepted}
              onChange={(e) => setConsentAccepted(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded border-gray-700 bg-gray-900 text-rose-600 focus:ring-rose-500 cursor-pointer"
            />
            <span className="text-xs text-gray-300 leading-relaxed">
              I consent to HerRoute processing my account and safety information in accordance with India&apos;s{" "}
              <strong className="text-white">DPDP Act, 2023</strong>. I understand HerRoute is an informational platform and does not provide emergency dispatch services.
            </span>
          </label>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full mt-2 py-3 rounded-xl bg-rose-700 hover:bg-rose-600 disabled:opacity-50 text-white font-semibold text-sm shadow-lg shadow-rose-950/60 transition flex items-center justify-center gap-2 cursor-pointer"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Creating Safe Account...
            </>
          ) : (
            "Create Account"
          )}
        </button>
      </form>

      <div className="mt-6 text-center text-xs text-gray-400">
        Already have an account?{" "}
        <Link href="/login" className="text-rose-400 font-semibold hover:text-rose-300 transition">
          Sign in
        </Link>
      </div>
    </div>
  );
}
