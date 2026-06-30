import React, { useState } from "react";
import {
  Camera,
  Shield,
  Sparkles,
  ChevronRight,
  AlertCircle,
  RefreshCw,
  ArrowRight,
  Zap,
  Globe,
  Users,
  Laptop,
  Lock,
  Clock,
  Sliders,
  Check
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface LandingPageProps {
  onSignIn: (email: string, pass: string) => void;
  onSignUp: (email: string, pass: string, name: string) => void;
  onPasswordReset: (email: string) => void;
  onGoogleSignIn: () => void;
  onMagicLinkSignIn: (email: string) => void;
  isLoading: boolean;
  error: string | null;
}

export default function LandingPage({
  onSignIn,
  onSignUp,
  onPasswordReset,
  onGoogleSignIn,
  onMagicLinkSignIn,
  isLoading,
  error
}: LandingPageProps) {
  const [authMode, setAuthMode] = useState<"signin" | "signup" | "forgot" | "magic">("signin");
  const [localError, setLocalError] = useState<string | null>(null);
  const [rememberMe, setRememberMe] = useState(false);

  // Navigation scrolling
  const scrollToAccess = () => {
    const el = document.getElementById("landing-login-console");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <div id="landing-page" className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-orange-500 selection:text-white relative overflow-hidden">

      {/* Premium Background Elements */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-orange-100/50 blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-orange-50/80 blur-[100px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:4rem_4rem]" />
      </div>

      {/* Navigation */}
      <nav className="relative z-10 max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5 cursor-pointer group" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <div className="w-10 h-10 bg-orange-500 flex items-center justify-center rounded-xl shadow-lg shadow-orange-500/20 group-hover:scale-110 transition-transform">
            <Camera className="w-5 h-5 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="font-display font-bold text-xl tracking-tight text-slate-900">
              Snapve<span className="text-orange-500">X</span> Studio
            </span>
            <span className="text-[9px] font-mono tracking-widest text-slate-400 uppercase font-bold">Enterprise Assets</span>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-8 text-[11px] font-bold uppercase tracking-widest text-slate-500">
          <a href="#" className="hover:text-orange-600 transition-colors">Features</a>
          <a href="#" className="hover:text-orange-600 transition-colors">Solutions</a>
          <button
            onClick={scrollToAccess}
            className="bg-slate-900 text-white px-6 py-2.5 rounded-xl hover:bg-orange-600 transition-all shadow-lg active:scale-95"
          >
            Start Engine
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-16 pb-24 grid lg:grid-cols-12 gap-16 items-center">
        <div className="lg:col-span-7 space-y-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-orange-50 border border-orange-100 rounded-2xl text-[10px] font-bold uppercase tracking-widest text-orange-600 shadow-sm">
            <Sparkles className="w-4 h-4" />
            V3.0 Released - Now with Hybrid Cloud
          </div>

          <h1 className="text-5xl sm:text-7xl font-display font-bold text-slate-950 leading-[1.1] tracking-tight">
            The Hub for <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-orange-400">Masterful Studios.</span>
          </h1>

          <p className="text-lg text-slate-600 leading-relaxed max-w-xl font-medium">
            Transform your creative business with enterprise-grade CRM, neural asset indexing, and white-label client modules. Engineered for high-end media teams.
          </p>

          <div className="flex flex-wrap gap-4 pt-4">
            <div className="flex items-center gap-3 px-5 py-3 bg-white border border-slate-200 rounded-2xl shadow-sm">
              <Shield className="w-5 h-5 text-orange-500" />
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">SOC2 Security</span>
            </div>
            <div className="flex items-center gap-3 px-5 py-3 bg-white border border-slate-200 rounded-2xl shadow-sm">
              <Globe className="w-5 h-5 text-orange-500" />
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">Edge Delivery</span>
            </div>
          </div>
        </div>

        {/* Auth Portal Card */}
        <div className="lg:col-span-5 relative">
          <motion.div
            id="landing-login-console"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="relative bg-white border border-slate-200 rounded-[40px] p-8 sm:p-10 shadow-[0_32px_64px_-12px_rgba(0,0,0,0.08)] space-y-8"
          >
            <div className="space-y-2">
              <h2 className="text-3xl font-display font-bold text-slate-900 tracking-tight">
                {authMode === "signin" ? "Operator Sign In" : authMode === "signup" ? "Create Studio" : authMode === "magic" ? "Magic Access" : "Reset Keys"}
              </h2>
              <p className="text-sm text-slate-500 font-medium">
                {authMode === "signin" ? "Enter your credentials to access the engine." :
                  authMode === "signup" ? "Join the enterprise photography ecosystem." :
                    authMode === "forgot" ? "Enter your email to receive recovery instructions." :
                      "Passwordless entry via one-time secure link."}
              </p>
            </div>

            {/* Auth Mode Tabs */}
            <div className="flex p-1 bg-slate-100 rounded-2xl border border-slate-200/50">
              <button
                onClick={() => { setAuthMode("signin"); setLocalError(null); }}
                className={`flex-1 py-3 text-[11px] font-bold uppercase tracking-widest rounded-xl transition-all ${authMode === "signin" ? "bg-white text-orange-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
              >
                Sign In
              </button>
              <button
                onClick={() => { setAuthMode("signup"); setLocalError(null); }}
                className={`flex-1 py-3 text-[11px] font-bold uppercase tracking-widest rounded-xl transition-all ${authMode === "signup" ? "bg-white text-orange-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
              >
                Register
              </button>
            </div>

            {/* Google OAuth Button */}
            {(authMode === "signin" || authMode === "signup") && (
              <button
                onClick={onGoogleSignIn}
                className="w-full py-4 px-6 bg-white border border-slate-200 rounded-2xl flex items-center justify-center gap-3 text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all active:scale-[0.98] shadow-sm group"
              >
                <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5 grayscale opacity-70 group-hover:grayscale-0 transition-all" />
                <span>Continue with Google</span>
              </button>
            )}

            <div className="relative flex items-center gap-4 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
              <div className="flex-1 h-[1px] bg-slate-200" />
              <span>or securely with email</span>
              <div className="flex-1 h-[1px] bg-slate-200" />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const email = formData.get("email") as string;
                const pass = formData.get("password") as string;
                const confirmPass = formData.get("confirmPassword") as string;
                const name = formData.get("name") as string;

                setLocalError(null);
                if (authMode === "signup") {
                  if (pass !== confirmPass) {
                    setLocalError("Secret Keys do not match. Please re-verify.");
                    return;
                  }
                  onSignUp(email, pass, name);
                } else if (authMode === "signin") {
                  onSignIn(email, pass);
                } else if (authMode === "magic") {
                  onMagicLinkSignIn(email);
                } else {
                  onPasswordReset(email);
                }
              }}
              className="space-y-6"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={authMode}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-5"
                >
                  {authMode === "signup" && (
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Studio / Owner Name</label>
                      <input name="name" required placeholder="Alexander Wright" className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-medium focus:outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all" />
                    </div>
                  )}

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Email Identity</label>
                    <input name="email" type="email" required placeholder="alex@studio.com" className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-medium focus:outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all" />
                  </div>

                  {(authMode === "signin" || authMode === "signup") && (
                    <div className="space-y-2">
                      <div className="flex justify-between items-center px-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Secret Key</label>
                        {authMode === "signin" && (
                          <button type="button" onClick={() => setAuthMode("forgot")} className="text-[10px] font-bold text-orange-600 hover:text-orange-700 tracking-widest uppercase transition-colors">Recovery</button>
                        )}
                      </div>
                      <input name="password" type="password" required={authMode !== "magic"} placeholder="••••••••" className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-medium focus:outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all" />
                    </div>
                  )}

                  {authMode === "signup" && (
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Confirm Secret Key</label>
                      <input name="confirmPassword" type="password" required placeholder="••••••••" className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-medium focus:outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all" />
                    </div>
                  )}

                  {authMode === "signin" && (
                    <div className="flex items-center gap-3 ml-1">
                      <input
                        type="checkbox"
                        id="remember"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="w-4 h-4 rounded-lg border-slate-300 text-orange-500 focus:ring-orange-500 cursor-pointer"
                      />
                      <label htmlFor="remember" className="text-xs font-bold text-slate-500 uppercase tracking-wider cursor-pointer select-none">Remember this station</label>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {(localError || error) && (
                <div className="p-4 bg-orange-50 border border-orange-100 rounded-2xl flex items-center gap-3 text-orange-700 shadow-sm">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <p className="text-xs font-bold">{localError || error}</p>
                </div>
              )}

              <div className="space-y-3">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-5 bg-orange-500 hover:bg-orange-600 text-white font-bold text-[11px] uppercase tracking-[0.3em] rounded-2xl transition-all shadow-xl shadow-orange-500/20 active:scale-95 disabled:opacity-50 disabled:grayscale flex items-center justify-center gap-2 group"
                >
                  {isLoading ? <RefreshCw className="w-4 h-4 animate-spin text-white" /> : (
                    <>
                      {authMode === "signin" ? "Initiate Entry" : authMode === "signup" ? "Register Unit" : authMode === "magic" ? "Request Magic link" : "Reset Node"}
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>

                {authMode === "signin" ? (
                  <button
                    type="button"
                    onClick={() => setAuthMode("magic")}
                    className="w-full py-4 text-[10px] font-bold text-slate-500 hover:text-orange-600 uppercase tracking-widest transition-colors flex items-center justify-center gap-2"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    Use Magic Link instead
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAuthMode("signin")}
                    className="w-full py-4 text-[10px] font-bold text-slate-500 hover:text-orange-600 uppercase tracking-widest transition-colors"
                  >
                    Back to Terminal
                  </button>
                )}
              </div>
            </form>

            <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[9px] font-bold text-slate-400 uppercase tracking-[0.2em]">
                <Shield className="w-3.5 h-3.5 text-orange-500" />
                <span>Encrypted Identity</span>
              </div>
              <div className="flex -space-x-2">
                {[1, 2, 3].map(i => (
                  <div key={i} className="w-6 h-6 rounded-full border-2 border-white bg-slate-200" />
                ))}
                <div className="w-6 h-6 rounded-full border-2 border-white bg-orange-100 flex items-center justify-center text-[8px] font-bold text-orange-600">+1k</div>
              </div>
            </div>
          </motion.div>
        </div>
      </main>

      {/* Footer / Trust Section */}
      <footer className="relative z-10 max-w-7xl mx-auto px-6 pb-12">
        <div className="pt-12 border-t border-slate-200/50 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-8 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            <span>© 2026 SnapveX Enterprise</span>
            <span className="hidden md:inline w-1 h-1 bg-slate-300 rounded-full" />
            <span className="hidden md:inline">Secure Portals for Media Teams</span>
          </div>
          <div className="flex items-center gap-6">
            <Laptop className="w-4 h-4 text-slate-300" />
            <Lock className="w-4 h-4 text-slate-300" />
            <Globe className="w-4 h-4 text-slate-300" />
          </div>
        </div>
      </footer>
    </div>
  );
}
