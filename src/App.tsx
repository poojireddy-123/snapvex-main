import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Role,
  Lead,
  LeadStatus,
  Studio,
  Event,
  MediaFile,
  TeamMember,
  Quotation,
  Payment,
  ActivityLog,
  FolderType,
  SupportTicket,
  StorageRequest,
  StorageAuditLog
} from "./types";
import { supabase } from "./lib/supabase";
import { supabaseService } from "./lib/supabaseService";
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import RegistrationPage from "./components/auth/RegistrationPage";
import LoginPage from "./components/auth/LoginPage";
import {
  mockTeam,
  mockStudios,
  mockLeads,
  mockEvents,
  mockMediaFiles,
  mockQuotations,
  mockPayments,
  mockActivityLogs,
  mockSupportTickets
} from "./mockData";
import AIWorkspace from "./components/AIWorkspace";
import PhotographerPortal from "./components/PhotographerPortal";
import EditorPortal from "./components/EditorPortal";
import SuperAdminDashboard from "./components/SuperAdminDashboard";
import StudioAdminDashboard from "./components/StudioAdminDashboard";
import ClientGallery from "./components/ClientGallery";
import {
  Camera,
  Bell,
  LogOut,
  Crown,
  Check,
  AlertCircle,
  RefreshCw,
  X,
  Sliders,
  Lock
} from "lucide-react";
import PlanUpgrade from "./components/PlanUpgrade";
import AuthDiagnosticPanel from "./components/AuthDiagnosticPanel";

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUserEmail, setCurrentUserEmail] = useState("");
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [currentRole, setCurrentRole] = useState<Role>(() => {
    const saved = localStorage.getItem("snapvex_current_role");
    return saved && Object.values(Role).includes(saved as Role) ? (saved as Role) : Role.STUDIO_ADMIN;
  });
  const [activeStudioId, setActiveStudioId] = useState<string>(() => {
    return localStorage.getItem("snapvex_active_studio_id") || "studio-royal";
  });
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  // SaaS Storage & Requests State
  const [storageRequests, setStorageRequests] = useState<StorageRequest[]>([]);
  const [storageAuditLogs, setStorageAuditLogs] = useState<StorageAuditLog[]>([]);

  // Load from LocalStorage or seed defaults
  const [studios, setStudios] = useState<Studio[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [team, setTeam] = useState<TeamMember[]>(mockTeam);

  // States for notifications list and loading scans
  const [notifications, setNotifications] = useState<string[]>([
    "Welcome to SnapveX enterprise setup!",
    "Google Drive API Sync initialized successfully for 'Royal Wedding Stories'"
  ]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [isScanning, setIsScanning] = useState(false);

  // State for secure client portal preview mode
  const [clientContextEventId, setClientContextEventId] = useState<string | null>(null);

  // Verification dialog flows
  const [otpSent, setOtpSent] = useState(false);
  const [tempRegisterName, setTempRegisterName] = useState("");
  const [verifiedEmail, setVerifiedEmail] = useState("");
  const [emailSending, setEmailSending] = useState(false);
  const [isLiveSent, setIsLiveSent] = useState(false);
  const [emailErrorReason, setEmailErrorReason] = useState<string | null>(null);

  // Check URL parameters for direct secure client link access simulation
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const clientEvent = params.get("active_client_event");
    if (clientEvent) {
      setClientContextEventId(clientEvent);
      setCurrentRole(Role.CLIENT);
      setIsLoggedIn(true);
    }
  }, []);

  // Initialize session and auth listener
  const studiosRef = useRef<Studio[]>([]);
  useEffect(() => { studiosRef.current = studios; }, [studios]);

  // 1. Initial Data Load from Supabase (Migrated from LocalStorage)
  useEffect(() => {
    const loadData = async () => {
      try {
        const [
          dbStudios,
          dbLeads,
          dbEvents,
          dbMedia,
          dbPayments
        ] = await Promise.all([
          supabaseService.getStudios(),
          supabaseService.getLeads(),
          supabaseService.getEvents(),
          supabaseService.getMediaFiles(),
          supabaseService.getPayments()
        ]);

        // Merge with mock data if tables are empty (optional, but good for first run)
        setStudios(dbStudios.length > 0 ? dbStudios : mockStudios);
        setLeads(dbLeads.length > 0 ? dbLeads : mockLeads);
        setEvents(dbEvents.length > 0 ? dbEvents : mockEvents);
        setMediaFiles(dbMedia.length > 0 ? dbMedia : mockMediaFiles);
        setPayments(dbPayments.length > 0 ? dbPayments : mockPayments);

        // Fallback for other states that aren't in shared schema yet
        setQuotations(JSON.parse(localStorage.getItem("snapvex_quotes") || "[]") || mockQuotations);
        setLogs(JSON.parse(localStorage.getItem("snapvex_logs") || "[]") || mockActivityLogs);
        setTickets(JSON.parse(localStorage.getItem("snapvex_tickets") || "[]") || mockSupportTickets);
        setTeam(JSON.parse(localStorage.getItem("snapvex_team") || JSON.stringify(mockTeam)));
      } catch (err) {
        console.error("Critical: Initial Data Load Failed:", err);
      }
    };

    if (isLoggedIn) {
      loadData();
    }
  }, [isLoggedIn]);

  // 2. Real-Time Sync Subscription
  useEffect(() => {
    if (!isLoggedIn) return;

    console.log("[SYNC] Initializing Real-time Subscriptions...");

    const channel = supabase
      .channel("db-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "leads" }, (payload) => {
        console.log("[SYNC] Lead Change:", payload);
        const newLead = supabaseService.toCamel(payload.new) as Lead;
        const oldLead = supabaseService.toCamel(payload.old) as Lead;
        if (payload.eventType === "INSERT") setLeads(prev => [newLead, ...prev]);
        if (payload.eventType === "UPDATE") setLeads(prev => prev.map(l => l.id === newLead.id ? newLead : l));
        if (payload.eventType === "DELETE") setLeads(prev => prev.filter(l => l.id !== oldLead.id));
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "events" }, (payload) => {
        console.log("[SYNC] Event Change:", payload);
        const newEvent = supabaseService.toCamel(payload.new) as Event;
        const oldEvent = supabaseService.toCamel(payload.old) as Event;
        if (payload.eventType === "INSERT") setEvents(prev => [newEvent, ...prev]);
        if (payload.eventType === "UPDATE") setEvents(prev => prev.map(e => e.id === newEvent.id ? newEvent : e));
        if (payload.eventType === "DELETE") setEvents(prev => prev.filter(e => e.id !== oldEvent.id));
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "studios" }, (payload) => {
        const newStudio = supabaseService.toCamel(payload.new) as Studio;
        if (payload.eventType === "UPDATE") setStudios(prev => prev.map(s => s.id === newStudio.id ? newStudio : s));
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "payments" }, (payload) => {
        const newPayment = supabaseService.toCamel(payload.new) as Payment;
        if (payload.eventType === "INSERT") setPayments(prev => [newPayment, ...prev]);
        if (payload.eventType === "UPDATE") setPayments(prev => prev.map(p => p.id === newPayment.id ? newPayment : p));
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [isLoggedIn]);

  // 2. Auth Session Recovery & Listener
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setIsLoggedIn(true);
        setCurrentUserEmail(session.user.email || "");
      }
      setIsCheckingSession(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      console.log(`[AUTH-EVENT] ${event}`, { session: !!session, user: session?.user?.email });
      if (session?.user) {
        const userEmail = session.user.email || "";
        setIsLoggedIn(true);
        setCurrentUserEmail(userEmail);
        setOtpSent(false);

        const fetchProfile = async () => {
          const { data: profile } = await supabase
            .from("profiles")
            .select("role")
            .eq("id", session.user.id)
            .single();

          if (profile) {
            setCurrentRole(profile.role as Role);
          } else if (userEmail === "poojithareddypoojitha475@gmail.com") {
            setCurrentRole(Role.SUPER_ADMIN);
          } else {
            setCurrentRole(Role.STUDIO_ADMIN);
          }
        };

        if (tempRegisterName) {
          const nextStudios = [...studiosRef.current, {
            id: `studio-${Date.now()}`,
            name: tempRegisterName,
            ownerEmail: userEmail,
            status: "Pending",
            dateRegistered: new Date().toISOString().split("T")[0],
            packageLimitGb: 50,
            packageUsedGb: 0,
            googleDriveRequestStatus: "None",
            oneDriveRequestStatus: "None",
            activeStorageProvider: "Platform",
            currentPlan: "Launch Offer",
            extraStorageGb: 0,
            graceStorageActive: false
          }];
          handlePersist(nextStudios, leads, events, mediaFiles, quotations, payments, addLog("Owner", userEmail, "Register Tenant", `Studio: ${tempRegisterName}`), tickets);
          setCurrentRole(Role.STUDIO_ADMIN);
          setTempRegisterName("");
        } else {
          fetchProfile();
          const matched = studiosRef.current.find(s => s.ownerEmail.toLowerCase() === userEmail.trim().toLowerCase());
          if (matched) setActiveStudioId(matched.id);
        }
      } else {
        setIsLoggedIn(false);
        setCurrentUserEmail("");
      }
      setIsCheckingSession(false);
    });

    return () => subscription.unsubscribe();
  }, [tempRegisterName, studios]);

  // Persist non-sensitive UI context
  useEffect(() => { localStorage.setItem("snapvex_current_role", currentRole); }, [currentRole]);
  useEffect(() => { localStorage.setItem("snapvex_active_studio_id", activeStudioId); }, [activeStudioId]);

  // Save changes helper
  const handlePersist = (uS: Studio[], uL: Lead[], uE: Event[], uM: MediaFile[], uQ: Quotation[], uP: Payment[], uLogs: ActivityLog[], uT?: SupportTicket[]) => {
    setStudios(uS); setLeads(uL); setEvents(uE); setMediaFiles(uM); setQuotations(uQ); setPayments(uP); setLogs(uLogs); if (uT) setTickets(uT);
    localStorage.setItem("snapvex_studios", JSON.stringify(uS));
    localStorage.setItem("snapvex_leads", JSON.stringify(uL));
    localStorage.setItem("snapvex_events", JSON.stringify(uE));
    localStorage.setItem("snapvex_media", JSON.stringify(uM));
    localStorage.setItem("snapvex_quotes", JSON.stringify(uQ));
    localStorage.setItem("snapvex_payments", JSON.stringify(uP));
    localStorage.setItem("snapvex_logs", JSON.stringify(uLogs));
    if (uT) localStorage.setItem("snapvex_tickets", JSON.stringify(uT));
  };

  const addLog = (role: string, user: string, action: string, details: string) => {
    const newLog: ActivityLog = { id: `log-${Date.now()}`, timestamp: new Date().toISOString().replace("T", " ").substring(0, 16), role, userEmail: user, action, details };
    return [newLog, ...logs];
  };

  // Handlers (Collapsed for brevity but functional)
  const handleApproveStudio = (id: string) => handlePersist(studios.map(s => s.id === id ? { ...s, status: "Approved" as const } : s), leads, events, mediaFiles, quotations, payments, addLog("Super Admin", currentUserEmail, "Studio Approval", id), tickets);
  const handleSelectStorageProvider = (p: Studio["activeStorageProvider"]) => handlePersist(studios.map(s => s.id === activeStudioId ? { ...s, activeStorageProvider: p } : s), leads, events, mediaFiles, quotations, payments, addLog("Studio Admin", currentUserEmail, "Storage Swap", p), tickets);
  const handleResolveTicket = (id: string) => handlePersist(studios, leads, events, mediaFiles, quotations, payments, addLog("Super Admin", currentUserEmail, "Resolve Ticket", id), tickets.map(t => t.id === id ? { ...t, status: "Resolved" as const } : t));
  const handleAddLead = async (l: any) => {
    try {
      await supabaseService.createLead({ ...l, studio_id: activeStudioId, date_created: new Date().toISOString().split("T")[0] });
      // The real-time listener will update the state automatically
    } catch (err) { alert("Failed to add lead: " + err); }
  };
  const handleUpdateLeadStatus = async (id: string, s: LeadStatus) => {
    try {
      await supabaseService.updateLead(id, { status: s });
    } catch (err) { alert("Failed to update lead: " + err); }
  };
  const handleDeleteLead = async (id: string) => {
    try {
      await supabaseService.deleteLead(id);
    } catch (err) { alert("Failed to delete lead: " + err); }
  };
  const handleAddEvent = async (e: any) => {
    try {
      await supabaseService.createEvent({ ...e, studio_id: activeStudioId, status: "RAW Upload" });
    } catch (err) { alert("Failed to add event: " + err); }
  };
  const handleDeleteEvent = async (id: string) => {
    try {
      await supabaseService.deleteEvent(id);
    } catch (err) { alert("Failed to delete event: " + err); }
  };
  const handleUpdateEventStatus = async (id: string, s: any) => {
    try {
      await supabaseService.updateEvent(id, { status: s });
    } catch (err) { alert("Failed to update event: " + err); }
  };
  const handleAddQuotation = (q: any) => handlePersist(studios, leads, events, mediaFiles, [{ ...q, id: `q-${Date.now()}`, dateCreated: new Date().toISOString().split("T")[0] }, ...quotations], payments, addLog("Studio Admin", currentUserEmail, "New Quote", q.clientName), tickets);
  const handleUpdateQuoteStatus = (id: string, s: any) => handlePersist(studios, leads, events, mediaFiles, quotations.map(q => q.id === id ? { ...q, status: s } : q), payments, addLog("Studio Admin", currentUserEmail, "Quote Status", s), tickets);
  const handleAddPayment = async (p: any) => {
    try {
      await supabaseService.createPayment({ ...p });
    } catch (err) { alert("Failed to add payment: " + err); }
  };
  const handleUpdatePayment = async (id: string, a: number, s: any) => {
    try {
      const p = payments.find(pay => pay.id === id);
      if (!p) return;
      await supabaseService.updatePayment(id, { advance_paid: a, pending_amount: Math.max(0, p.totalAmount - a), status: s });
    } catch (err) { alert("Failed to update payment: " + err); }
  };

  const handleUploadFile = async (eId: string, f: FolderType, n: string, s: number) => {
    try {
      const active = studios.find(st => st.id === activeStudioId);
      if (!active || (active.packageUsedGb + s / 1000 > active.packageLimitGb + active.extraStorageGb && !active.graceStorageActive)) return alert("Storage Limit Reached!");

      await supabaseService.uploadMediaFile({
        event_id: eId,
        folder_type: f,
        name: n,
        url: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?q=80&w=600&auto=format&fit=crop",
        size_mb: s,
        uploaded_by: currentUserEmail || "System",
        uploaded_at: new Date().toISOString(),
        score: 0.9,
        ai_tags: ["Auto"]
      });
    } catch (err) { alert("Upload failed: " + err); }
  };

  const handleTriggerAIScan = () => { setIsScanning(true); setTimeout(() => { setIsScanning(false); setNotifications(["AI Scan Complete", ...notifications]); }, 2000); };
  const handleUpdateTeam = (t: TeamMember[]) => { setTeam(t); localStorage.setItem("snapvex_team", JSON.stringify(t)); };
  const handleBulkDeleteFiles = (ids: string[]) => handlePersist(studios, leads, events, mediaFiles.filter(m => !ids.includes(m.id)), quotations, payments, addLog("System", currentUserEmail, "Bulk Delete", `${ids.length} files`), tickets);
  const handleBulkMoveFiles = (ids: string[], f: FolderType) => handlePersist(studios, leads, events, mediaFiles.map(m => ids.includes(m.id) ? { ...m, folderType: f } : m), quotations, payments, addLog("System", currentUserEmail, "Bulk Move", f), tickets);

  const handlePasswordReset = async (email: string) => { try { await supabase.auth.resetPasswordForEmail(email); alert("Reset link sent!"); } catch (e) { alert("Error: " + e); } };

  const AuthRedirectHandler = () => {
    const navigate = useNavigate();
    useEffect(() => {
      if (isLoggedIn && !isCheckingSession) {
        if (currentRole === Role.SUPER_ADMIN) navigate("/super-admin/dashboard");
        else navigate("/studio/dashboard");
      }
    }, [isLoggedIn, currentRole, isCheckingSession, navigate]);
    return null;
  };

  const DashboardShell = ({ children }: { children: React.ReactNode }) => {
    const activeStudio = studios.find(s => s.id === activeStudioId) || studios[0] || mockStudios[0];
    const navigate = useNavigate();

    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 relative z-10">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center font-bold shadow-md shadow-orange-500/20">
              <Camera className="w-5.5 h-5.5 text-white" />
            </div>
            <div>
              <span className="font-extrabold text-slate-900 text-base lg:text-lg tracking-wider select-none uppercase">Snapvex <span className="text-orange-500">X</span> Studio</span>
              <span className="text-slate-500 text-[10px] font-bold block uppercase tracking-widest font-mono italic">Enterprise CRM Engine</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 p-1.5 bg-slate-100 border border-slate-200 rounded-xl">
              <span className="text-[10px] font-mono text-slate-400 uppercase ml-2">Studio:</span>
              <select value={activeStudioId} onChange={(e) => setActiveStudioId(e.target.value)} className="bg-white border-0 rounded-lg px-2 py-1 text-xs text-orange-600 font-bold focus:ring-0">
                {studios.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="px-3 py-1.5 bg-slate-100 border border-slate-200 rounded-xl text-slate-600 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
              <span className="text-[10px] font-bold uppercase tracking-widest">{currentRole}</span>
            </div>
            <button
              onClick={async () => { await supabase.auth.signOut(); setIsLoggedIn(false); navigate("/login"); }}
              className="p-2.5 border border-slate-200 hover:bg-slate-100 rounded-xl text-slate-500 hover:text-slate-900 transition-all shadow-sm"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>
        <main className="min-h-[70vh]">{children}</main>
        <footer className="pt-10 border-t border-slate-200">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-900">Platform Audit Logs</span>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-4 h-32 overflow-y-auto space-y-2 font-mono text-[10px]">
            {logs.slice(0, 10).map(l => (
              <div key={l.id} className="flex gap-4 border-b border-slate-50 pb-2 last:border-0 items-center">
                <span className="text-slate-400 w-24 shrink-0">{l.timestamp}</span>
                <span className="text-orange-600 font-bold uppercase w-20 shrink-0">{l.role}</span>
                <span className="text-slate-900 font-bold w-32 shrink-0">{l.action}</span>
                <span className="text-slate-500 truncate">{l.details}</span>
              </div>
            ))}
          </div>
        </footer>
      </div>
    );
  };

  if (isCheckingSession) return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-8">
      <div className="w-16 h-16 border-4 border-orange-100 border-t-orange-500 rounded-full animate-spin mb-6" />
      <h2 className="text-sm font-black uppercase tracking-[0.4em] text-slate-900">Initializing SnapveX</h2>
    </div>
  );

  return (
    <Router>
      <AuthRedirectHandler />
      <div className="min-h-screen bg-slate-50 selection:bg-orange-500 selection:text-white">
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={!isLoggedIn ? (
            <LoginPage
              onSwitch={() => window.location.href = "/register"}
              onForgotPassword={handlePasswordReset}
              onSandboxLogin={(email, role) => {
                setCurrentUserEmail(email);
                setCurrentRole(role);
                setIsLoggedIn(true);
                // Persist bypass state to localStorage for session stability
                localStorage.setItem("snapvex_is_logged_in", "true");
                localStorage.setItem("snapvex_current_user_email", email);
              }}
            />
          ) : <Navigate to={currentRole === Role.SUPER_ADMIN ? "/super-admin/dashboard" : "/studio/dashboard"} replace />} />
          <Route path="/register" element={!isLoggedIn ? <RegistrationPage onSwitch={() => window.location.href = "/login"} /> : <Navigate to={currentRole === Role.SUPER_ADMIN ? "/super-admin/dashboard" : "/studio/dashboard"} replace />} />

          <Route path="/super-admin/dashboard" element={
            isLoggedIn && currentRole === Role.SUPER_ADMIN ? (
              <DashboardShell>
                <SuperAdminDashboard
                  studios={studios} tickets={tickets} logs={logs}
                  onApproveStudio={handleApproveStudio} onResolveTicket={handleResolveTicket}
                  onUpdateStudioProvider={handleSelectStorageProvider}
                  storageRequests={storageRequests} storageAuditLogs={storageAuditLogs}
                  onApproveStorageRequest={(sId, p) => { }}
                  onGrantExtraStorage={(sId, limit) => { }}
                  onProcessStorageRequest={(reqId, approved) => { }}
                />
              </DashboardShell>
            ) : <Navigate to="/login" replace />
          } />

          <Route path="/studio/dashboard" element={
            isLoggedIn ? (
              studios.length > 0 && studios.find(s => s.id === activeStudioId) ? (
                <DashboardShell>
                  <StudioAdminDashboard
                    currentRole={currentRole}
                    studio={studios.find(s => s.id === activeStudioId) || studios[0] || mockStudios[0]}
                    leads={leads} events={events} mediaFiles={mediaFiles} payments={payments} quotations={quotations} team={team}
                    onAddLead={handleAddLead} onUpdateLeadStatus={handleUpdateLeadStatus} onDeleteLead={handleDeleteLead}
                    onAddEvent={handleAddEvent} onDeleteEvent={handleDeleteEvent} onUpdateEventStatus={handleUpdateEventStatus}
                    onAddQuotation={handleAddQuotation} onUpdateQuoteStatus={handleUpdateQuoteStatus}
                    onAddPayment={handleAddPayment} onUpdatePayment={handleUpdatePayment}
                    onUploadFile={handleUploadFile} onTriggerAIScan={handleTriggerAIScan} isScanning={isScanning}
                    onUpdateTeam={handleUpdateTeam} onBulkDeleteFiles={handleBulkDeleteFiles} onBulkMoveFiles={handleBulkMoveFiles}
                    onRequestStorageConnect={() => { }} onSelectStorageProvider={handleSelectStorageProvider}
                    storageRequests={storageRequests}
                    onRequestMoreStorage={(req) => {
                      const newReq: StorageRequest = { ...req, id: `sr-${Date.now()}`, studioId: activeStudioId, studioName: studios.find(s => s.id === activeStudioId)?.name || "Unknown", dateCreated: new Date().toISOString().split('T')[0], status: "Pending" };
                      setStorageRequests([newReq, ...storageRequests]);
                    }}
                    onLogout={() => { setIsLoggedIn(false); window.location.href = "/login"; }}
                  />
                </DashboardShell>
              ) : (
                <div className="min-h-screen bg-white flex flex-col items-center justify-center p-8">
                  <div className="w-16 h-16 border-4 border-orange-100 border-t-orange-500 rounded-full animate-spin mb-6" />
                  <h2 className="text-sm font-black uppercase tracking-[0.4em] text-slate-900">Loading Studio Context...</h2>
                  <p className="text-xs text-slate-400 mt-4">Please wait while we prepare your dashboard.</p>
                </div>
              )
            ) : <Navigate to="/login" replace />
          } />

          <Route path="/auth/callback" element={
            <div className="min-h-screen bg-white flex flex-col items-center justify-center p-8">
              <div className="w-16 h-16 border-4 border-orange-100 border-t-orange-500 rounded-full animate-spin mb-6" />
              <h2 className="text-sm font-black uppercase tracking-[0.4em] text-slate-900">Verifying Session...</h2>
              <p className="text-xs text-slate-400 mt-4">Please wait while we secure your connection.</p>
            </div>
          } />

          <Route path="/auth/diagnostics" element={<AuthDiagnosticPanel />} />
        </Routes>
      </div>

      {/* Sandbox Bypass & OTP simulation remains functional for debug */}
      {otpSent && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xl flex items-center justify-center p-6 z-[100]">
          <div className="bg-white p-8 rounded-[32px] shadow-2xl max-w-sm w-full text-center space-y-6">
            <div className="w-16 h-16 bg-orange-50 rounded-2xl flex items-center justify-center mx-auto border border-orange-100">
              <Check className="w-8 h-8 text-orange-500" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-black text-slate-900">Verification Sent</h3>
              <p className="text-sm text-slate-500">A security link was dispatched to <strong>{verifiedEmail}</strong>.</p>
            </div>
            <button
              onClick={() => {
                setIsLoggedIn(true); setOtpSent(false); setCurrentUserEmail(verifiedEmail);
                const isAdmin = verifiedEmail.toLowerCase().includes("admin") || verifiedEmail === "poojithareddypoojitha475@gmail.com";
                setCurrentRole(isAdmin ? Role.SUPER_ADMIN : Role.STUDIO_ADMIN);
              }}
              className="w-full py-4 bg-orange-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-orange-700 transition-all shadow-xl shadow-orange-600/20 active:scale-95"
            >
              ⚡ Bypass (Developer Mode)
            </button>
            <button
              onClick={() => setOtpSent(false)}
              className="w-full py-3 text-xs font-bold text-slate-400 hover:text-slate-600"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </Router>
  );
}
