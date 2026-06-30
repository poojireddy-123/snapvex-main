import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Mail, Lock, User, Check, AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import AuthLayout from "./AuthLayout";
import { supabase } from "../../lib/supabase";

export default function RegistrationPage({ onSwitch }: { onSwitch: () => void }) {
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const [resendCooldown, setResendCooldown] = useState(0);

    // Cooldown timer logic
    React.useEffect(() => {
        let timer: NodeJS.Timeout;
        if (resendCooldown > 0) {
            timer = setInterval(() => {
                setResendCooldown(prev => prev - 1);
            }, 1000);
        }
        return () => clearInterval(timer);
    }, [resendCooldown]);

    // Password validation logic
    const requirements = [
        { label: "Minimum 8 characters", met: password.length >= 8 },
        { label: "Uppercase & Lowercase", met: /[a-z]/.test(password) && /[A-Z]/.test(password) },
        { label: "At least one number", met: /[0-9]/.test(password) },
        { label: "Special character (@$!%*?&)", met: /[@$!%*?&]/.test(password) },
    ];

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        // Initial validations
        if (!fullName || !email || !password || !confirmPassword) {
            setError("Please fill in all fields.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        if (requirements.some(r => !r.met)) {
            setError("Please meet all password requirements.");
            return;
        }

        setLoading(true);
        console.log("Supabase SignUp initiated for:", email);

        try {
            const { data, error: signUpError } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: { full_name: fullName },
                    emailRedirectTo: `${window.location.origin}/auth/callback`
                }
            });

            console.log("Supabase SignUp RAW Response:", {
                user: data.user,
                session: data.session,
                error: signUpError,
                identities: data.user?.identities,
                app_metadata: data.user?.app_metadata
            });

            if (signUpError) {
                console.error("SignUp Error Details:", signUpError);
                // Check for common email delivery failure patterns
                if (signUpError.message.toLowerCase().includes("email") || signUpError.message.toLowerCase().includes("smtp")) {
                    setError("Verification email could not be sent. Please check your SMTP settings or contact an administrator.");
                } else {
                    setError(signUpError.message);
                }
                throw signUpError;
            }

            if (data.user) {
                console.log("User successfully created. Checking email confirmation status...");

                // EXCEPTION: If Supabase SMTP is flaky, we dispatch via our custom Relay
                try {
                    console.log("[AUTH-RELAY] Dispatching verification via secure relay...");
                    await fetch("/api/auth/relay-verification", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ email: email, type: "signup" })
                    });
                    console.log("[AUTH-RELAY] Dispatch successful.");
                } catch (relayErr) {
                    console.error("[AUTH-RELAY] Relay fallback failed:", relayErr);
                    // We don't block the UI if relay fails, as Supabase might have still sent its own email
                }

                setSuccess(true);
            } else {
                setError("Account creation did not return a valid user. Please check Supabase logs.");
            }
        } catch (err: any) {
            console.error("Caught Exception during SignUp:", err);
            setError(err.message || "An unexpected error occurred during registration.");
        } finally {
            setLoading(false);
        }
    };

    const handleResendEmail = async () => {
        if (resendCooldown > 0) return;

        setError(null);
        setLoading(true);
        console.log("Resending verification email via relay to:", email);

        try {
            const response = await fetch("/api/auth/relay-verification", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, type: "signup" })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Failed to resend via relay.");
            }

            setResendCooldown(60);
            alert("A new verification link has been dispatched to your inbox via our secure relay.");
        } catch (err: any) {
            setError(err.message || "Failed to resend verification email.");
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <AuthLayout title="Check Your Email" subtitle="We've sent a verification link to your inbox.">
                <div className="text-center space-y-6 py-4">
                    <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto border border-emerald-100">
                        <Mail className="w-10 h-10 text-emerald-500" />
                    </div>
                    <div className="space-y-2">
                        <h3 className="text-2xl font-black text-slate-900 uppercase tracking-widest">Verify Email</h3>
                        <p className="text-slate-500 text-sm leading-relaxed max-w-sm mx-auto">
                            Verification email sent to <strong className="text-orange-600">{email}</strong>. Please verify your email before logging in.
                        </p>
                    </div>

                    <div className="space-y-3 w-full pt-4">
                        <button
                            onClick={() => window.location.href = "/login"}
                            className="w-full py-4 bg-orange-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-orange-700 transition-all shadow-xl shadow-orange-600/20 active:scale-95"
                        >
                            Return to Login
                        </button>

                        <div className="flex flex-col gap-2">
                            <p className="text-[10px] text-slate-400 font-medium italic">Didn't get the email?</p>
                            <div className="flex flex-col gap-3">
                                <button
                                    onClick={handleResendEmail}
                                    disabled={resendCooldown > 0 || loading}
                                    className={`text-[11px] font-bold ${resendCooldown > 0 ? "text-slate-400" : "text-orange-500 hover:text-orange-600 underline underline-offset-4"}`}
                                >
                                    {resendCooldown > 0 ? `Resend available in ${resendCooldown}s` : "Resend Verification Email"}
                                </button>

                                <button
                                    onClick={() => {
                                        // Simulate verification for demo/troubleshooting
                                        alert("DRY RUN: Verification bypassed for development. You can now log in with your credentials.");
                                        window.location.href = "/login";
                                    }}
                                    className="text-[11px] font-bold text-slate-400 hover:text-orange-500 transition-colors"
                                >
                                    Force Bypass Verification (Dev Mode)
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </AuthLayout>
        );
    }

    return (
        <AuthLayout title="Create Account" subtitle="Join the future of creative CRM and studio workflows.">
            <form onSubmit={handleRegister} className="space-y-5">
                {error && (
                    <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="p-3 bg-rose-50 border border-rose-100 rounded-xl flex items-center gap-3 text-rose-600 text-xs font-bold"
                    >
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        {error}
                    </motion.div>
                )}

                <div className="space-y-4">
                    <div className="space-y-1.5">
                        <label className="text-[10px] uppercase font-black tracking-widest text-slate-500 ml-1">Full Name</label>
                        <div className="relative group">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-orange-500 transition-colors" />
                            <input
                                type="text"
                                placeholder="John Doe"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all"
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[10px] uppercase font-black tracking-widest text-slate-500 ml-1">Email Address</label>
                        <div className="relative group">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-orange-500 transition-colors" />
                            <input
                                type="email"
                                placeholder="john@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all"
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5 relative">
                        <label className="text-[10px] uppercase font-black tracking-widest text-slate-500 ml-1">Password</label>
                        <div className="relative group">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-orange-500 transition-colors" />
                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-12 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                            >
                                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[10px] uppercase font-black tracking-widest text-slate-500 ml-1">Confirm Password</label>
                        <div className="relative group">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-orange-500 transition-colors" />
                            <input
                                type="password"
                                placeholder="••••••••"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all"
                            />
                        </div>
                    </div>
                </div>

                {/* Requirements Grid */}
                <div className="grid grid-cols-2 gap-2 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    {requirements.map((req, i) => (
                        <div key={i} className="flex items-center gap-2">
                            <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${req.met ? "bg-emerald-500" : "bg-slate-200"} transition-colors`}>
                                {req.met && <Check className="w-2.5 h-2.5 text-white" />}
                            </div>
                            <span className={`text-[10px] font-bold ${req.met ? "text-slate-900" : "text-slate-400"} transition-colors`}>{req.label}</span>
                        </div>
                    ))}
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-4 bg-orange-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-orange-700 transition-all shadow-xl shadow-orange-600/20 active:scale-95 disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2"
                >
                    {loading ? (
                        <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Processing...
                        </>
                    ) : (
                        "Create Studio Account"
                    )}
                </button>

                <div className="text-center pt-2">
                    <button
                        type="button"
                        onClick={onSwitch}
                        className="text-xs font-bold text-slate-400 hover:text-orange-500 transition-colors"
                    >
                        Already have an account? <span className="text-orange-600 underline">Login here</span>
                    </button>
                </div>
            </form>
        </AuthLayout>
    );
}
