import Link from "next/link";
import { Shield, MapPin, Clock, PhoneCall, AlertTriangle, ArrowRight, CheckCircle2 } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#090D16] text-gray-100">
      {/* Top Header */}
      <header className="border-b border-gray-800/80 bg-[#111827]/70 backdrop-blur sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-600 to-rose-800 flex items-center justify-center shadow-lg shadow-rose-950/50">
              <Shield className="w-5 h-5 text-white" />
            </span>
            <span className="text-xl font-bold tracking-tight text-white">
              Her<span className="text-rose-500">Route</span>
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm text-gray-300 font-medium">
            <Link href="/explore" className="hover:text-white transition">Live Map</Link>
            <Link href="/destinations" className="hover:text-white transition">Destinations</Link>
            <Link href="/emergency" className="text-rose-400 font-semibold hover:text-rose-300 transition">Emergency Hub</Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm font-semibold px-4 py-2 rounded-lg text-gray-200 hover:text-white hover:bg-gray-800 transition"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="text-sm font-semibold px-4 py-2 rounded-lg bg-rose-700 hover:bg-rose-600 text-white shadow-md shadow-rose-950 transition flex items-center gap-1.5"
            >
              Get Started <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="py-20 px-4 max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-950/40 border border-rose-800/40 text-rose-300 text-xs font-semibold mb-6">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
            India-First Women-First Travel Safety & Intelligence
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white leading-tight mb-6">
            Travel India with <span className="text-rose-500">Clarity</span>, Confidence & Trusted Companions.
          </h1>

          <p className="text-lg text-gray-300 max-w-2xl mx-auto mb-10 leading-relaxed">
            Evidence-based destination safety intelligence, proactive scheduled check-ins, and verified local emergency directories built specifically for women.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/register"
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-rose-700 hover:bg-rose-600 text-white font-semibold shadow-lg shadow-rose-950/60 transition flex items-center justify-center gap-2"
            >
              Plan a Safe Trip <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/destinations"
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-gray-800/80 hover:bg-gray-800 border border-gray-700 text-gray-200 font-semibold transition flex items-center justify-center gap-2"
            >
              <MapPin className="w-4 h-4 text-rose-400" /> Explore Destinations
            </Link>
          </div>

          {/* Legal / Operational Transparency Disclaimer */}
          <div className="mt-14 max-w-2xl mx-auto p-4 rounded-xl bg-gray-900/90 border border-amber-900/40 text-left flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div className="text-xs text-gray-300 leading-relaxed">
              <strong className="text-amber-400 font-semibold">Important Transparency Notice:</strong> HerRoute provides objective travel safety intelligence and check-in workflows. We are not an emergency dispatch agency or police service. Missed check-ins and emergency shortcuts connect with your trusted contacts and official national helplines (112).
            </div>
          </div>
        </section>

        {/* Feature Grid */}
        <section id="safety-intel" className="py-16 px-4 max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">Engineered for Your Solo Peace of Mind</h2>
            <p className="text-sm text-gray-400 max-w-xl mx-auto">Objective safety evidence without fabricated algorithms or false safety promises.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-gray-900/60 border border-gray-800 hover:border-gray-700 transition">
              <div className="w-12 h-12 rounded-xl bg-rose-950/60 border border-rose-800/40 flex items-center justify-center mb-4 text-rose-400">
                <MapPin className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Sourced Destination Intel</h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                Objective neighborhood guides covering lighting, night transit, verified safe spots, and real community reports with source attribution.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-gray-900/60 border border-gray-800 hover:border-gray-700 transition">
              <div className="w-12 h-12 rounded-xl bg-emerald-950/60 border border-emerald-800/40 flex items-center justify-center mb-4 text-emerald-400">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Scheduled Check-Ins</h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                Low-friction 1-tap "I&apos;m Safe" confirmations. If you miss a schedule and grace period expires, authorized contacts are automatically notified.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-gray-900/60 border border-gray-800 hover:border-gray-700 transition">
              <div className="w-12 h-12 rounded-xl bg-amber-950/60 border border-amber-800/40 flex items-center justify-center mb-4 text-amber-400">
                <PhoneCall className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Verified Emergency Hub</h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                1-tap direct dialers for 112, 1090 Women Helpline, and 181, with GPS distance to the nearest verified police desk and 24/7 hospital.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 bg-[#070A11] py-8 px-4 text-xs text-gray-400">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            © {new Date().getFullYear()} HerRoute. Built with pride for women travelers in India.
          </div>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="hover:text-gray-200">DPDP Privacy Notice</Link>
            <Link href="/safety" className="hover:text-gray-200">Safety Disclaimers</Link>
            <Link href="/emergency" className="text-rose-400 font-semibold hover:text-rose-300">National Emergency: 112</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
