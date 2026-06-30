import React from "react";
import { motion } from "motion/react";
import { Camera } from "lucide-react";

interface AuthLayoutProps {
    children: React.ReactNode;
    title: string;
    subtitle: string;
}

export default function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
    return (
        <div className="min-h-screen bg-white flex items-center justify-center p-4 font-sans">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-24 -left-24 w-96 h-96 bg-orange-100 rounded-full blur-3xl opacity-50" />
                <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-orange-50 rounded-full blur-3xl opacity-50" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-[480px] z-10"
            >
                <div className="text-center mb-10">
                    <div className="inline-flex items-center gap-3 mb-6">
                        <div className="w-12 h-12 rounded-2xl bg-orange-500 flex items-center justify-center shadow-xl shadow-orange-500/20">
                            <Camera className="w-7 h-7 text-white" />
                        </div>
                        <span className="text-2xl font-black tracking-tighter uppercase text-slate-900">
                            Snapve<span className="text-orange-500">X</span>
                        </span>
                    </div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight mb-2 underline decoration-orange-500 decoration-4 underline-offset-8">
                        {title}
                    </h1>
                    <p className="text-slate-500 font-medium">{subtitle}</p>
                </div>

                <div className="bg-white/80 backdrop-blur-xl border border-slate-200 rounded-[32px] p-8 shadow-2xl shadow-slate-200/50 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500 to-orange-400" />
                    {children}
                </div>

                <div className="mt-8 text-center">
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">
                        &copy; 2026 SnapveX Creative CRM. All rights reserved.
                    </p>
                </div>
            </motion.div>
        </div>
    );
}
