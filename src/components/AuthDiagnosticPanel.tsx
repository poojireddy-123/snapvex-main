import React, { useState, useEffect } from "react";
import { Shield, CheckCircle, XCircle, AlertTriangle, RefreshCw, Mail, Server, Database, Zap } from "lucide-react";
import AuthLayout from "./auth/AuthLayout";

interface DiagnosticData {
    timestamp: string;
    environment: {
        supabase_url: boolean;
        supabase_service_role: boolean;
        smtp_host: string;
        smtp_user: string;
        smtp_pass: boolean;
        node_env: string;
    };
    smtp_test: {
        status: string;
        error: string | null;
    };
}

export default function AuthDiagnosticPanel() {
    const [data, setData] = useState<DiagnosticData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchDiagnostics = async () => {
        setLoading(true);
        try {
            const resp = await fetch("/api/auth/diagnostic-status");
            if (!resp.ok) throw new Error("Failed to reach diagnostic endpoint");
            const d = await resp.json();
            setData(d);
            setError(null);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDiagnostics();
    }, []);

    const StatusIcon = ({ success, warning = false }: { success: boolean; warning?: boolean }) => {
        if (success) return <CheckCircle className="w-5 h-5 text-emerald-500" />;
        if (warning) return <AlertTriangle className="w-5 h-5 text-amber-500" />;
        return <XCircle className="w-5 h-5 text-rose-500" />;
    };

    return (
        <AuthLayout title="System Diagnostics" subtitle="Auth & Infrastructure Integrity Audit">
            <div className="space-y-6">
                {loading && !data ? (
                    <div className="flex flex-col items-center justify-center py-12 space-y-4">
                        <RefreshCw className="w-8 h-8 text-orange-500 animate-spin" />
                        <p className="text-xs font-black uppercase tracking-widest text-slate-400">Auditing Systems...</p>
                    </div>
                ) : error ? (
                    <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center gap-3">
                        <AlertTriangle className="w-5 h-5 text-rose-500" />
                        <p className="text-xs font-bold text-rose-600">{error}</p>
                    </div>
                ) : data && (
                    <div className="space-y-6">
                        {/* Core Infrastructure */}
                        <div className="bg-slate-50 border border-slate-100 rounded-[24px] p-5 space-y-4">
                            <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
                                <Database className="w-4 h-4 text-orange-500" />
                                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-900">Supabase State</h4>
                            </div>

                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-slate-600">API URL Connection</span>
                                    <StatusIcon success={data.environment.supabase_url} />
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-slate-600">Service Role Key</span>
                                    <StatusIcon success={data.environment.supabase_service_role} />
                                </div>
                            </div>
                        </div>

                        {/* SMTP Health */}
                        <div className="bg-slate-50 border border-slate-100 rounded-[24px] p-5 space-y-4">
                            <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
                                <Mail className="w-4 h-4 text-orange-500" />
                                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-900">Mail Delivery (Relay)</h4>
                            </div>

                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-slate-600">SMTP Server Status</span>
                                    <StatusIcon success={data.smtp_test.status === "connected"} />
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-slate-600">Relay Credentials</span>
                                    <StatusIcon success={data.environment.smtp_pass} />
                                </div>
                                {data.smtp_test.error && (
                                    <div className="p-3 bg-white rounded-xl border border-rose-100 mt-2">
                                        <p className="text-[10px] font-mono text-rose-600 leading-tight">
                                            {data.smtp_test.error}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                        {/* Test Email Utility */}
                        <div className="bg-white border border-slate-200 rounded-[24px] p-5 space-y-4 shadow-sm group hover:border-orange-200 transition-colors">
                            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                                <Zap className="w-4 h-4 text-orange-500" />
                                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-900">Delivery Test Utility</h4>
                            </div>
                            <div className="space-y-3">
                                <p className="text-[10px] text-slate-400 font-medium">Verify your SMTP configuration by sending a standalone test message.</p>
                                <input
                                    type="email"
                                    placeholder="Enter destination email"
                                    id="test-email-input"
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-xs font-bold focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                                />
                                <button
                                    onClick={async () => {
                                        const emailInput = document.getElementById('test-email-input') as HTMLInputElement;
                                        const email = emailInput.value;
                                        if (!email) {
                                            alert("Please enter a destination email.");
                                            return;
                                        }
                                        setLoading(true);
                                        try {
                                            const resp = await fetch("/api/auth/test-email", {
                                                method: "POST",
                                                headers: { "Content-Type": "application/json" },
                                                body: JSON.stringify({ email })
                                            });
                                            const res = await resp.json();
                                            if (resp.ok) alert("Success! Check your inbox for the test message.");
                                            else throw new Error(res.error);
                                        } catch (e: any) {
                                            alert("Test Failed: " + e.message);
                                        } finally {
                                            setLoading(false);
                                        }
                                    }}
                                    disabled={loading}
                                    className="w-full py-4 bg-orange-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-orange-700 transition-all flex items-center justify-center gap-2 shadow-xl shadow-orange-600/20 active:scale-95 disabled:opacity-50"
                                >
                                    <Mail className="w-3.5 h-3.5" />
                                    {loading ? 'Sending Test...' : 'Send Test via SMTP'}
                                </button>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <button
                                onClick={fetchDiagnostics}
                                className="w-full py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
                            >
                                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                                Refresh Audit
                            </button>
                            <button
                                onClick={() => window.location.href = "/login"}
                                className="w-full py-4 bg-white border border-slate-200 text-slate-600 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all"
                            >
                                Back to Login
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </AuthLayout>
    );
}
