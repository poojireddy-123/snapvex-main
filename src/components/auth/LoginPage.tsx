import React, { useState } from "react";
import { motion } from "motion/react";
import { Mail, Lock, AlertCircle, Eye, EyeOff, Loader2, Check, Shield, User as UserIcon, Zap } from "lucide-react";
import AuthLayout from "./AuthLayout";
import LoginConfirmModal from "./LoginConfirmModal";
import { supabase } from "../../lib/supabase";
import { Role } from "../../types";

interface LoginPageProps {
    onSwitch: () => void;
    onForgotPassword: (email: string) => void;
    onSandboxLogin: (email: string, role: Role) => void;
}

export default function LoginPage({ onSwitch, onForgotPassword, onSandboxLogin }: LoginPageProps) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showConfirmModal, setShowConfirmModal] = useState(false);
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

    const handleLoginAttempt = (e: React.FormEvent) => {
        e.preventDefault();
        if (!email || !password) {
            setError("Please enter your email and password.");
            return;
        }
        setError(null);
        setShowConfirmModal(true);
    };

    const handleResendEmail = async () => {
        if (resendCooldown > 0) return;

        setError(null);
        setLoading(true);
        console.log("Resending verification email via Relay to:", email);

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
            alert("A fresh verification link has been dispatched to your inbox via our secure relay.");
        } catch (err: any) {
            console.error("Relay Error:", err);
            setError(`Relay Error: ${err.message}. Please try the bypass if issues persist.`);
        } finally {
            setLoading(false);
        }
    };

    const handleFinalLogin = async () => {
        setLoading(true);
        setError(null);
        try {
            const { data, error: loginError } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (loginError) {
                console.error("Login Error Details:", loginError);
                if (loginError.message.includes("Email not confirmed")) {
                    setError("Your email is not verified. Check your inbox for the link, or click below to request a new link via our secure relay.");
                    return;
                }
                throw loginError;
            }

            // If login successful, App.tsx's onAuthStateChange will handle redirection
        } catch (err: any) {
            setError(err.message || "Invalid login credentials.");
            setShowConfirmModal(false);
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout title="Welcome Back" subtitle="Log in to manage your creative studio empire.">
            <form onSubmit={handleLoginAttempt} className="space-y-6">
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
                </div>

                <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 cursor-pointer group">
                        <div className="relative flex items-center">
                            <input
                                type="checkbox"
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                                className="peer sr-only"
                            />
                            <div className="w-4.5 h-4.5 bg-slate-100 border border-slate-200 rounded-md peer-checked:bg-orange-500 peer-checked:border-orange-500 transition-all" />
                            <Check className="absolute left-0.5 top-0.5 w-3.5 h-3.5 text-white opacity-0 peer-checked:opacity-100 transition-opacity" />
                        </div>
                        <span className="text-xs font-bold text-slate-500 group-hover:text-slate-700 transition-colors">Remember Me</span>
                    </label>
                    <button
                        type="button"
                        onClick={() => onForgotPassword(email)}
                        className="text-xs font-bold text-orange-600 hover:text-orange-700 transition-colors"
                    >
                        Forgot Password?
                    </button>
                </div>

                <button
                    type="submit"
                    className="w-full py-4 bg-orange-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-orange-700 transition-all shadow-xl shadow-orange-600/20 active:scale-95 flex items-center justify-center gap-2"
                >
                    Sign In to Dashboard
                </button>

                {error?.includes("not verified") && (
                    <button
                        type="button"
                        onClick={async () => {
                            setLoading(true);
                            try {
                                const resp = await fetch("/api/auth/relay-verification", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, type: "signup" }) });
                                const res = await resp.json();
                                if (!resp.ok) throw new Error(res.error);
                                alert("Success: Verification link resent via relay!");
                                setError("Verification link resent. Please check your inbox.");
                            } catch (e: any) {
                                alert("Error: " + e.message);
                            } finally {
                                setLoading(false);
                            }
                        }}
                        className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                    >
                        Resend Verification Link via Relay
                    </button>
                )}

                {/* Quick Access Roles */}
                <div className="pt-6 border-t border-slate-100 space-y-4">
                    <div className="flex items-center gap-2 px-1">
                        <Zap className="w-3.5 h-3.5 text-orange-500" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Development Quick Access</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <button
                            type="button"
                            onClick={() => onSandboxLogin("poojithareddypoojitha475@gmail.com", Role.SUPER_ADMIN)}
                            className="flex items-center justify-center gap-2 p-3 bg-slate-50 hover:bg-orange-50 border border-slate-200 hover:border-orange-200 rounded-2xl group transition-all"
                        >
                            <Shield className="w-4 h-4 text-slate-400 group-hover:text-orange-500" />
                            <span className="text-[11px] font-bold text-slate-600 group-hover:text-orange-600">Super Admin</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => onSandboxLogin("poojireddy039@gmail.com", Role.STUDIO_ADMIN)}
                            className="flex items-center justify-center gap-2 p-3 bg-slate-50 hover:bg-orange-50 border border-slate-200 hover:border-orange-200 rounded-2xl group transition-all"
                        >
                            <UserIcon className="w-4 h-4 text-slate-400 group-hover:text-orange-500" />
                            <span className="text-[11px] font-bold text-slate-600 group-hover:text-orange-600">Studio Admin</span>
                        </button>
                    </div>

                    <p className="text-[10px] text-center text-slate-400 font-medium">
                        Click a role to pre-fill developer credentials
                    </p>
                </div>

                <div className="text-center pt-2">
                    <button
                        type="button"
                        onClick={onSwitch}
                        className="text-xs font-bold text-slate-400 hover:text-orange-500 transition-colors"
                    >
                        Don't have an account? <span className="text-orange-600 underline">Register here</span>
                    </button>
                </div>
            </form>

            <LoginConfirmModal
                isOpen={showConfirmModal}
                onClose={() => setShowConfirmModal(false)}
                onConfirm={handleFinalLogin}
                loading={loading}
                email={email}
            />
        </AuthLayout>
    );
}
