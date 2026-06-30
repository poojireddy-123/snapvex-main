import React from "react";
import { Check, Sparkles, Zap, Shield, Crown, Globe, Users, Database, ZapOff } from "lucide-react";
import { Studio } from "../types";

interface PlanUpgradeProps {
    studio: Studio;
    onUpgrade: (plan: "Free" | "Pro") => void;
}

export default function PlanUpgrade({ studio, onUpgrade }: PlanUpgradeProps) {
    const currentPlan = (studio.currentPlan === "Launch Offer" || studio.packageLimitGb <= 50) ? "Free" : "Pro";

    const plans = [
        {
            name: "Free Plan",
            id: "Free",
            icon: <ZapOff className="w-5 h-5 text-slate-400" />,
            price: "₹0",
            period: "/month",
            description: "Ideal for individual photographers and small emerging studios.",
            features: [
                "1 Studio Dashboard",
                "2 Team Members",
                "Lead Management",
                "Client Management",
                "Event Management",
                "Quotation Generator",
                "Google Drive Integration",
                "Client Gallery",
                "Basic Analytics",
                "50GB Media Storage Included"
            ],
            limits: [
                "5 Active Events",
                "2 Team Members max"
            ],
            cta: "Current Plan",
            featured: false
        },
        {
            name: "Pro Plan",
            id: "Pro",
            icon: <Crown className="w-5 h-5 text-amber-500" />,
            price: "₹1,999",
            period: "/month",
            description: "Scale your studio with unlimited staff and advanced AI automation.",
            features: [
                "Unlimited Team Members",
                "Advanced Team Assignment",
                "Task Management",
                "Payment Tracking",
                "Client Gallery (Premium)",
                "Album Approval Workflow",
                "WhatsApp Notifications",
                "Analytics Dashboard",
                "100GB Media Storage Included",
                "AI: Smart Photo Search & Face ID"
            ],
            limits: [
                "Unlimited Events",
                "Unlimited Team Roster"
            ],
            cta: "Upgrade to Pro",
            featured: true
        }
    ];

    return (
        <div className="space-y-10 py-4 animate-fade-in text-slate-800 font-sans">

            {/* Header section with premium hook */}
            <div className="text-center space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-orange-50 border border-orange-100 rounded-full text-orange-700 text-[10px] font-black uppercase tracking-widest">
                    <Sparkles className="w-3.5 h-3.5" /> Scale your creative studio
                </div>
                <h2 className="text-3xl font-black text-slate-950 tracking-tight">Flexible Studio Plans</h2>
                <p className="text-sm text-slate-500 max-w-xl mx-auto font-medium">
                    Choose a plan that matches your studio's scale. Seamlessly upgrade to unlock AI features and unlimited collaboration.
                </p>
            </div>

            {/* Pricing Matrix */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
                {plans.map((plan) => (
                    <div
                        key={plan.id}
                        className={`relative flex flex-col p-8 rounded-[40px] border transition-all duration-500 hover:scale-102 ${plan.featured
                            ? "bg-slate-950 text-white border-slate-800 shadow-2xl shadow-orange-500/20"
                            : "bg-white text-slate-800 border-slate-200 shadow-sm hover:shadow-xl"
                            }`}
                    >
                        {/* Featured Badge */}
                        {plan.featured && (
                            <div className="absolute -top-4 right-8 bg-gradient-to-r from-orange-500 to-orange-400 text-white text-[10px] font-black px-4 py-1.5 rounded-full shadow-lg uppercase tracking-tighter">
                                Most Popular & Recommended
                            </div>
                        )}

                        <div className="flex justify-between items-start mb-6">
                            <div className={`p-3 rounded-2xl ${plan.featured ? "bg-slate-800" : "bg-slate-50 text-slate-400"}`}>
                                {plan.icon}
                            </div>
                            <div className="text-right">
                                <div className="flex items-baseline justify-end gap-1">
                                    <span className={`text-3xl font-black ${plan.featured ? "text-white" : "text-slate-900 font-sans"}`}>{plan.price}</span>
                                    <span className={`text-sm font-bold ${plan.featured ? "text-slate-400" : "text-slate-500"}`}>{plan.period}</span>
                                </div>
                                <span className={`text-[10px] font-bold uppercase tracking-widest ${plan.featured ? "text-orange-400" : "text-slate-400 font-mono"}`}>Billed monthly</span>
                            </div>
                        </div>

                        <div className="mb-8">
                            <h3 className={`text-xl font-black mb-2 ${plan.featured ? "text-white" : "text-slate-900"}`}>{plan.name}</h3>
                            <p className={`text-xs leading-relaxed font-bold ${plan.featured ? "text-slate-400" : "text-slate-500 font-medium"}`}>{plan.description}</p>
                        </div>

                        {/* Feature List */}
                        <div className="flex-grow space-y-6 mb-10">
                            <div className="space-y-3.5">
                                <span className={`text-[10px] font-black uppercase tracking-widest font-mono ${plan.featured ? "text-orange-300" : "text-slate-400"}`}>Platform Features</span>
                                # SAME as above
                                <ul className="space-y-3">
                                    {plan.features.map((feature, i) => (
                                        <li key={i} className="flex items-center gap-3 text-xs font-bold leading-none">
                                            <div className={`shrink-0 w-4.5 h-4.5 rounded-full flex items-center justify-center ${plan.featured ? "bg-orange-500/20" : "bg-emerald-50"}`}>
                                                <Check className={`w-3 h-3 ${plan.featured ? "text-orange-400" : "text-emerald-600"}`} />
                                            </div>
                                            <span className={plan.featured ? "text-slate-200" : "text-slate-600"}>{feature}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="space-y-3.5 pt-6 border-t border-slate-200/10">
                                <span className={`text-[10px] font-black uppercase tracking-widest font-mono ${plan.featured ? "text-orange-300" : "text-slate-400"}`}>Limits & Quotas</span>
                                <ul className="space-y-3">
                                    {plan.limits.map((limit, i) => (
                                        <li key={i} className="flex items-center gap-3 text-xs font-bold leading-none">
                                            <Shield className={`w-4 h-4 ${plan.featured ? "text-orange-400" : "text-slate-300"}`} />
                                            <span className={plan.featured ? "text-slate-200" : "text-slate-600"}>{limit}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        {/* CTA Button */}
                        <button
                            onClick={() => onUpgrade(plan.id as "Free" | "Pro")}
                            className={`w-full py-4 rounded-2xl text-xs font-black uppercase tracking-widest transition-all active:scale-95 ${currentPlan === plan.id
                                ? (plan.featured ? "bg-slate-800 text-white shadow-inner" : "bg-orange-50 text-orange-600 border border-orange-200")
                                : (plan.featured
                                    ? "bg-white text-slate-950 hover:bg-slate-100 shadow-lg shadow-white/10"
                                    : "bg-slate-950 text-white hover:bg-slate-900 shadow-xl shadow-slate-950/20")
                                } cursor-pointer`}
                        >
                            {currentPlan === plan.id ? (
                                <span className="flex items-center justify-center gap-2">
                                    <Check className="w-4 h-4" /> Active Current Plan
                                </span>
                            ) : plan.cta}
                        </button>
                    </div>
                ))}
            </div>

            {/* Trust Bar */}
            <div className="max-w-4xl mx-auto flex flex-wrap justify-center gap-8 pt-10 border-t border-slate-100">
                <div className="flex items-center gap-2 text-3xs font-black text-slate-400 uppercase tracking-widest">
                    <Globe className="w-4 h-4" /> 500+ Studios Globally
                </div>
                <div className="flex items-center gap-2 text-3xs font-black text-slate-400 uppercase tracking-widest">
                    <Database className="w-4 h-4" /> ISO Encrypted Storage
                </div>
                <div className="flex items-center gap-2 text-3xs font-black text-slate-400 uppercase tracking-widest">
                    <Users className="w-4 h-4" /> Dedicated Support Desk
                </div>
            </div>
        </div>
    );
}
