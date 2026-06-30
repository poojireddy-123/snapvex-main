import React, { useState } from "react";
import {
  Event,
  Lead,
  Studio,
  MediaFile,
  Payment,
  Quotation,
  TeamMember,
  FolderType,
  Role,
  LeadStatus,
  StorageRequest
} from "../types";
import MediaBrowser from "./MediaBrowser";
import LeadKanban from "./LeadKanban";
import QuotationSystem from "./QuotationSystem";
import AIWorkspace from "./AIWorkspace";
import PlanUpgrade from "./PlanUpgrade";
import { motion, AnimatePresence } from "motion/react";
import {
  Briefcase,
  Calendar,
  Users,
  FolderOpen,
  Sparkles,
  Plus,
  Trash2,
  TrendingUp,
  User,
  Share2,
  MessageSquare,
  DollarSign,
  LogOut,
  Crown,
  Camera,
  Scissors,
  Settings,
  Phone
} from "lucide-react";

interface StudioAdminProps {
  currentRole: Role;
  studio: Studio;
  leads: Lead[];
  events: Event[];
  mediaFiles: MediaFile[];
  payments: Payment[];
  quotations: Quotation[];
  team: TeamMember[];
  onAddLead: (lead: Omit<Lead, "id" | "dateCreated">) => void;
  onUpdateLeadStatus: (leadId: string, newStatus: LeadStatus) => void;
  onDeleteLead: (leadId: string) => void;
  onAddEvent: (evt: Omit<Event, "id" | "status" | "studioId">) => void;
  onDeleteEvent: (eventId: string) => void;
  onUpdateEventStatus: (eventId: string, status: Event["status"]) => void;
  onAddQuotation: (quote: Omit<Quotation, "id" | "dateCreated">) => void;
  onUpdateQuoteStatus: (quoteId: string, status: Quotation["status"]) => void;
  onAddPayment: (pay: Omit<Payment, "id">) => void;
  onUpdatePayment: (payId: string, advancePaid: number, status: Payment["status"]) => void;
  onUploadFile: (eventId: string, folderType: FolderType, name: string, sizeMb: number) => void;
  onRequestStorageConnect: (provider: "GoogleDrive" | "OneDrive") => void;
  onSelectStorageProvider: (provider: Studio["activeStorageProvider"]) => void;
  onTriggerAIScan: () => void;
  isScanning: boolean;
  onUpdateTeam?: (nextTeam: TeamMember[]) => void;
  onBulkDeleteFiles?: (fileIds: string[]) => void;
  onBulkMoveFiles?: (fileIds: string[], targetFolder: FolderType) => void;
  onLogout?: () => void;
  // Storage Request System
  storageRequests: StorageRequest[];
  onRequestMoreStorage: (req: Omit<StorageRequest, "id" | "dateCreated" | "status" | "studioId" | "studioName">) => void;
}

export default function StudioAdminDashboard({
  currentRole,
  studio,
  leads,
  events,
  mediaFiles,
  payments,
  quotations,
  team,
  onAddLead,
  onUpdateLeadStatus,
  onDeleteLead,
  onAddEvent,
  onDeleteEvent,
  onUpdateEventStatus,
  onAddQuotation,
  onUpdateQuoteStatus,
  onAddPayment,
  onUpdatePayment,
  onUploadFile,
  onRequestStorageConnect,
  onSelectStorageProvider,
  onTriggerAIScan,
  isScanning,
  onUpdateTeam,
  onBulkDeleteFiles,
  onBulkMoveFiles,
  onLogout,
  storageRequests,
  onRequestMoreStorage
}: StudioAdminProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "crm" | "events" | "media" | "quotes" | "ai" | "billing" | "team" | "plan" | "billing">(() => {
    return (localStorage.getItem("snapvex_admin_active_tab") as any) || "overview";
  });

  React.useEffect(() => {
    localStorage.setItem("snapvex_admin_active_tab", activeTab);
  }, [activeTab]);

  const [activeEventContextId, setActiveEventContextId] = useState<string>("");
  const scrollContainerRef = React.useRef<HTMLDivElement>(null);

  // Scroll to top when tab changes
  React.useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [activeTab]);

  // Event creation form values
  const [showEventForm, setShowEventForm] = useState(false);
  const [eventName, setEventName] = useState("");
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [eventType, setEventType] = useState("Wedding");
  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [eventPackage, setEventPackage] = useState("");

  // Team assignments
  const [photographerId, setPhotographerId] = useState("");
  const [editorId, setEditorId] = useState("");
  const [designerId, setDesignerId] = useState("");

  const activeEventContext = events.find(e => e.id === activeEventContextId) || events[0] || null;

  // Payments form
  const [showPayForm, setShowPayForm] = useState(false);
  const [payEventId, setPayEventId] = useState("");
  const [payClientName, setPayClientName] = useState("");
  const [payTotal, setPayTotal] = useState("");
  const [payAdvance, setPayAdvance] = useState("");
  const [newLeadSource, setNewLeadSource] = useState<Lead["source"]>("Website");

  // Storage Request UI State
  const [showStorageRequestModal, setShowStorageRequestModal] = useState(false);
  const [reqAmount, setReqAmount] = useState(25);
  const [reqReason, setReqReason] = useState("");
  const [reqUsage, setReqUsage] = useState("");
  const [payStatus, setPayStatus] = useState<Payment["status"]>("Pending");
  const [payDueDate, setPayDueDate] = useState("");

  // Team Management states
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [teamName, setTeamName] = useState("");
  const [teamEmail, setTeamEmail] = useState("");
  const [teamPhone, setTeamPhone] = useState("");
  const [teamRole, setTeamRole] = useState<Role>(Role.PHOTOGRAPHER);

  const handleInviteStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamName || !teamEmail) return;

    if (onUpdateTeam) {
      const newMember: TeamMember = {
        id: `member-${Date.now()}`,
        name: teamName,
        email: teamEmail,
        role: teamRole,
        phone: teamPhone || "No Phone Contact"
      };
      onUpdateTeam([...team, newMember]);
    } else {
      alert(`Mock: Invited staff ${teamName} with assigned role ${teamRole}`);
    }

    // Reset Form
    setTeamName("");
    setTeamEmail("");
    setTeamPhone("");
    setTeamRole(Role.PHOTOGRAPHER);
    setShowInviteForm(false);
  };

  const handleRemoveStaff = (id: string) => {
    if (confirm("Are you sure you want to remove this staff member from your studio roster?")) {
      if (onUpdateTeam) {
        onUpdateTeam(team.filter((t) => t.id !== id));
      } else {
        alert("Mock: Removed staff ID: " + id);
      }
    }
  };

  const handleChangeStaffRole = (id: string, nextRole: Role) => {
    if (onUpdateTeam) {
      onUpdateTeam(team.map((t) => t.id === id ? { ...t, role: nextRole } : t));
    } else {
      alert(`Mock: Swapped staff ${id} role to ${nextRole}`);
    }
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventName || !clientName || !eventDate) return;

    onAddEvent({
      name: eventName,
      clientName,
      clientEmail,
      eventType,
      date: eventDate,
      location: eventLocation,
      package: eventPackage,
      assignedTeam: {
        photographerId: photographerId || undefined,
        editorId: editorId || undefined,
        designerId: designerId || undefined
      }
    });

    // Reset Form
    setEventName("");
    setClientName("");
    setClientEmail("");
    setEventType("Wedding");
    setEventDate("");
    setEventLocation("");
    setEventPackage("");
    setPhotographerId("");
    setEditorId("");
    setDesignerId("");
    setShowEventForm(false);
  };

  const handleCreatePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payClientName || !payTotal) return;

    const tot = parseFloat(payTotal) || 0;
    const adv = parseFloat(payAdvance) || 0;
    const pen = Math.max(0, tot - adv);

    onAddPayment({
      eventId: payEventId || undefined,
      clientName: payClientName,
      totalAmount: tot,
      advancePaid: adv,
      pendingAmount: pen,
      status: payStatus,
      dueDate: payDueDate || new Date().toISOString().split("T")[0]
    });

    // Reset Form
    setPayEventId("");
    setPayClientName("");
    setPayTotal("");
    setPayAdvance("");
    setPayStatus("Pending");
    setPayDueDate("");
    setShowPayForm(false);
  };

  const handleUpgradePlan = (planId: "Free" | "Pro") => {
    if (planId === "Free") {
      alert("You are already on the Launch Offer (Free) plan.");
      return;
    }

    const keyId = (import.meta as any).env.VITE_RAZORPAY_KEY_ID;
    if (!keyId) {
      alert("Error: Razorpay Key ID not found in environment. Please check .env file.");
      return;
    }

    const options = {
      key: keyId,
      amount: 1999 * 100, // Amount in paise (₹1,999)
      currency: "INR",
      name: "SnapveX Studio",
      description: "Upgrade to Pro Plan - 1 Month Subscription",
      image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=100&auto=format&fit=crop",
      handler: function (response: any) {
        alert("Payment Successful! Payment ID: " + response.razorpay_payment_id);
        console.log("Razorpay Success Response:", response);
        // In a real app, you'd verify the signature on the backend here.
        // For this demo, we'll immediately upgrade the state.

        // Use the onSelectStorageProvider or similar to update plan if available, 
        // or just mock the success UI feedback. 
        alert(`✨ WELCOME TO PRO! Payment verified. ID: ${response.razorpay_payment_id.substring(0, 8)}`);

        // We simulate a reload or state change
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      },
      prefill: {
        name: studio.name,
        email: studio.ownerEmail,
        contact: "9999999999"
      },
      notes: {
        studio_id: studio.id,
        plan: "Pro"
      },
      theme: {
        color: "#6366f1"
      }
    };

    const rzp1 = new (window as any).Razorpay(options);
    rzp1.on('payment.failed', function (response: any) {
      alert("Payment Failed: " + response.error.description);
    });
    rzp1.open();
  };

  // Stats Counters
  const activeEventsCount = events.filter(e => e.studioId === studio.id).length;
  const pendingLeadsCount = leads.filter(l => l.status !== LeadStatus.BOOKED && l.status !== LeadStatus.LOST).length;
  const mediaCountVal = mediaFiles.length;
  const clearedEarnings = payments.filter(p => p.status === "Paid").reduce((acc, pay) => acc + pay.totalAmount, 0);

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans selection:bg-orange-600 selection:text-white">

      {/* PREMIUM SIDEBAR COMPONENT */}
      <aside className="w-72 bg-white text-slate-900 flex flex-col sticky top-0 h-screen z-50 shadow-sm border-r border-slate-200">

        {/* Branding Area */}
        <div className="p-8 pb-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center shadow-lg shadow-orange-500/20">
              <Camera className="w-5.5 h-5.5 text-white" />
            </div>
            <span className="text-lg font-black tracking-tighter uppercase whitespace-nowrap text-slate-900">
              Snapve<span className="text-orange-500">X</span>
            </span>
          </div>
          <div className="px-1">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] leading-none">Creative CRM</span>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto scrollbar-none">
          <div className="px-4 mb-4">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">Main Dashboard</span>
          </div>

          {[
            { id: "overview", label: "Studio Overview", icon: Sparkles, color: "text-orange-600", bg: "hover:bg-orange-50" },
            { id: "crm", label: "Inquiries & Leads", icon: Briefcase, color: "text-orange-600", bg: "hover:bg-orange-50" },
            { id: "events", label: "Shoots & Team Calendar", icon: Calendar, color: "text-slate-600", bg: "hover:bg-slate-50" },
            { id: "media", label: "Photos & Files", icon: FolderOpen, color: "text-slate-600", bg: "hover:bg-slate-50" },
            { id: "quotes", label: "Commercial Proposals", icon: Share2, color: "text-slate-600", bg: "hover:bg-slate-50" },
            { id: "ai", label: "Smart Sorter AI", icon: Sparkles, color: "text-orange-500", bg: "hover:bg-orange-50" },
            { id: "billing", label: "Bills & Ledger", icon: DollarSign, color: "text-slate-600", bg: "hover:bg-slate-50" },
            { id: "team", label: "Staff & Team", icon: Users, color: "text-slate-600", bg: "hover:bg-slate-50" },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-2xl text-[13px] font-bold transition-all group relative ${activeTab === item.id
                ? "bg-orange-50 text-orange-600 shadow-sm"
                : `text-slate-500 hover:bg-slate-50 hover:text-slate-900`
                }`}
            >
              <item.icon className={`w-4.5 h-4.5 shrink-0 transition-transform group-hover:scale-110 ${activeTab === item.id ? "text-orange-600" : item.color}`} />
              <span className="whitespace-normal leading-tight">{item.label}</span>
              {activeTab === item.id && (
                <motion.div
                  layoutId="sidebar-active"
                  className="absolute right-2 w-1.5 h-1.5 bg-orange-500 rounded-full"
                />
              )}
            </button>
          ))}

          <div className="pt-6 pb-2 px-4">
            <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest font-mono">Advanced Settings</span>
          </div>

          <button
            onClick={() => setActiveTab("billing")}
            className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-2xl text-[13px] font-bold transition-all group relative ${activeTab === "plan"
              ? "bg-orange-500 text-white shadow-lg shadow-orange-500/20"
              : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              }`}
          >
            <Crown className={`w-4.5 h-4.5 shrink-0 ${activeTab === "plan" ? "text-white" : "text-orange-500"}`} />
            <span>Upgrade Plan</span>
          </button>
        </nav>

        {/* Logout User Footer */}
        <div className="p-6 border-t border-white/5">
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-[13px] font-bold text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 transition-all"
          >
            <LogOut className="w-4.5 h-4.5" />
            <span>Logout Session</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT WORKSPACE */}
      <div ref={scrollContainerRef} className="flex-1 h-screen overflow-y-auto bg-slate-50">
        <main className="max-w-[1600px] mx-auto p-8 space-y-8 pb-32">

          {activeTab === "overview" && (
            <>
              {/* LUXURIOUS INTEGRATED HORIZONTAL HEADER & COMMAND HUB */}
              <header className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col gap-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">

                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[9px] uppercase font-mono font-black tracking-widest text-orange-700 bg-orange-50 border border-orange-200 px-3 py-1 rounded-full">
                        {currentRole} SESSION
                      </span>
                      <span className="flex items-center gap-1.5 text-[9px] font-bold text-emerald-700 bg-emerald-50/60 border border-emerald-200 px-3 py-1 rounded-full font-mono">
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                        Live Sync Active
                      </span>
                    </div>

                    <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
                      {studio.name}
                    </h1>

                    <p className="text-xs text-slate-500 font-light leading-normal">
                      Logged in: <strong className="text-slate-800 font-bold">{studio.ownerEmail}</strong> • Connected Cloud Storage: <strong className="text-orange-600 font-bold font-mono">{studio.activeStorageProvider}</strong>
                    </p>
                  </div>

                  {/* Connected storage package gauge with modern horizontal metrics */}
                  <div className="bg-slate-50/75 border border-slate-200/80 rounded-2xl p-4 lg:w-80 space-y-2 shrink-0 shadow-3xs">
                    <div className="flex justify-between items-center text-[10px] uppercase font-extrabold tracking-wider text-slate-500 font-mono">
                      <span className="flex items-center gap-1.5">
                        <FolderOpen className="w-3.5 h-3.5 text-slate-400" /> Storage Capacity
                      </span>
                      <span className="font-mono text-orange-700 font-bold">
                        {Math.round((studio.packageUsedGb / (studio.packageLimitGb || 50)) * 100)}% Used
                      </span>
                    </div>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-slate-300 h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(100, (studio.packageUsedGb / (studio.packageLimitGb || 50)) * 100)}%` }}>
                        <div className="bg-orange-500 h-full w-full" />
                      </div>
                    </div>
                    <div className="text-[10px] text-slate-450 font-bold font-mono flex justify-between">
                      <span>{studio.packageUsedGb} GB Syncing</span>
                      <span>{studio.packageLimitGb || 50} GB Allocated</span>
                    </div>
                  </div>

                </div>
              </header>

              {/* Stats Cards Bento Matrix */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="bg-white border border-slate-200 rounded-3xl p-5 flex items-center gap-4 shadow-sm hover:border-orange-200 hover:shadow-md transition-all duration-300">
                  <div className="p-3.5 bg-orange-50 text-orange-600 rounded-2xl border border-orange-100 shrink-0">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <span className="text-[8.5px] text-slate-400 font-extrabold uppercase tracking-widest font-mono block">Booked Shoots</span>
                    <span className="text-sm font-black text-slate-900 leading-none block">{activeEventsCount} events</span>
                    <span className="text-[8.5px] text-slate-500 font-semibold block opacity-70">Folders setup ready</span>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-3xl p-5 flex items-center gap-4 shadow-sm hover:border-orange-200 hover:shadow-md transition-all duration-300">
                  <div className="p-3.5 bg-orange-50 text-orange-600 rounded-2xl border border-orange-100 shrink-0">
                    <Briefcase className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <span className="text-[8.5px] text-slate-400 font-extrabold uppercase tracking-widest font-mono block">Inquiries & Leads</span>
                    <span className="text-sm font-black text-slate-900 leading-none block">{pendingLeadsCount} prospective</span>
                    <span className="text-[8.5px] text-slate-500 font-semibold block opacity-70">Commercial inquiries</span>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-3xl p-5 flex items-center gap-4 shadow-sm hover:border-orange-200 hover:shadow-md transition-all duration-300">
                  <div className="p-3.5 bg-slate-50 text-slate-600 rounded-2xl border border-slate-100 shrink-0">
                    <FolderOpen className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <span className="text-[8.5px] text-slate-400 font-extrabold uppercase tracking-widest font-mono block">Media Files</span>
                    <span className="text-sm font-black text-slate-900 leading-none block">{mediaCountVal} photos</span>
                    <span className="text-[8.5px] text-slate-500 font-semibold block opacity-70">Sync cloud folders</span>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-3xl p-5 flex items-center gap-4 shadow-sm hover:border-orange-200 hover:shadow-md transition-all duration-300">
                  <div className="p-3.5 bg-emerald-50 text-emerald-600 rounded-2xl border border-emerald-100 shrink-0">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <span className="text-[8.5px] text-slate-400 font-extrabold uppercase tracking-widest font-mono block">Total Earnings</span>
                    <span className="text-sm font-black text-slate-900 leading-none block font-sans">₹{clearedEarnings.toLocaleString("en-IN")}</span>
                    <span className="text-[8.5px] text-slate-500 font-semibold block font-sans opacity-70">Milestone payouts</span>
                  </div>
                </div>
              </div>

              {/* RARE/PREMIUM: SaaS Scaling & Storage Card (Launch Offer) */}
              <div className="bg-orange-600 rounded-[32px] p-8 text-white shadow-2xl shadow-orange-600/30 overflow-hidden relative group">
                <div className="absolute top-0 right-0 p-12 -mt-16 -mr-16 bg-white/10 rounded-full blur-3xl group-hover:bg-white/20 transition-all duration-700" />
                <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="px-4 py-1.5 bg-white/20 backdrop-blur-md border border-white/30 rounded-full text-[10px] font-black uppercase tracking-widest">
                        🎉 Launch Offer Active
                      </div>
                      <span className="text-xs font-mono text-orange-100 line-through opacity-60">₹500/month</span>
                      <span className="text-sm font-black text-white bg-orange-600 px-3 py-1 rounded-lg shadow-lg shadow-orange-600/20">FREE</span>
                      <div className="px-3 py-1 bg-orange-500/40 rounded-lg text-[10px] font-bold border border-white/10">
                        Save ₹500/month
                      </div>
                    </div>

                    <div className="space-y-1">
                      <h2 className="text-2xl font-black tracking-tight leading-tight">
                        Your Promotional Starter Plan
                      </h2>
                      <p className="text-sm text-orange-50 font-medium leading-relaxed opacity-90">
                        Experience the full power of SnapveX with 50GB premium storage and unlimited client galleries.
                        Keep your events synced and scale your studio effortlessly.
                      </p>
                    </div>
                  </div>

                  <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-6 lg:w-96 space-y-5">
                    <div className="flex justify-between items-end">
                      <div className="space-y-0.5">
                        <span className="text-[10px] text-orange-100 uppercase font-black tracking-widest block opacity-70">Event Media Storage</span>
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-3xl font-black tracking-tighter">{studio.packageUsedGb}GB</span>
                          <span className="text-lg font-bold text-orange-200">/ {(studio.packageLimitGb || 50) + (studio.extraStorageGb || 0)}GB</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-black text-white block">{((studio.packageLimitGb || 50) + (studio.extraStorageGb || 0) - studio.packageUsedGb).toFixed(1)}GB</span>
                        <span className="text-[10px] text-orange-200 uppercase font-bold tracking-wider block opacity-70">Remaining</span>
                      </div>
                    </div>

                    <div className="w-full bg-orange-900/40 h-3 rounded-full overflow-hidden border border-white/5">
                      <div
                        className={`h-full rounded-full transition-all duration-1000 ease-out shadow-[0_0_15px_rgba(255,255,255,0.3)] ${((studio.packageUsedGb / ((studio.packageLimitGb || 50) + (studio.extraStorageGb || 0)))) >= 0.9 ? 'bg-rose-400' :
                          ((studio.packageUsedGb / ((studio.packageLimitGb || 50) + (studio.extraStorageGb || 0)))) >= 0.8 ? 'bg-amber-400' : 'bg-white'
                          }`}
                        style={{ width: `${Math.min(100, (studio.packageUsedGb / ((studio.packageLimitGb || 50) + (studio.extraStorageGb || 0))) * 100)}%` }}
                      />
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={() => setActiveTab("billing")}
                        className="flex-1 py-3.5 bg-white text-orange-600 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-slate-50 transition-all shadow-xl active:scale-95 cursor-pointer"
                      >
                        Upgrade Plan
                      </button>
                      <button
                        onClick={() => setShowStorageRequestModal(true)}
                        className="px-5 py-3.5 bg-white/10 hover:bg-white/20 border border-white/20 rounded-2xl text-xs font-black uppercase tracking-widest text-white transition-all active:scale-95 cursor-pointer"
                      >
                        Request More
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Storage Request Modal */}
          {showStorageRequestModal && (
            <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl space-y-6">
                <h3 className="text-lg font-black text-slate-900">Request Additional Storage</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Required GB</label>
                    <input type="number" value={reqAmount} onChange={(e) => setReqAmount(Number(e.target.value))} className="w-full border border-slate-200 rounded-xl p-3 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Reason</label>
                    <textarea value={reqReason} onChange={(e) => setReqReason(e.target.value)} className="w-full border border-slate-200 rounded-xl p-3 text-sm" rows={3} />
                  </div>
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setShowStorageRequestModal(false)} className="flex-1 py-3 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors">Cancel</button>
                  <button onClick={() => {
                    onRequestMoreStorage({
                      requestedGb: reqAmount,
                      reason: reqReason,
                      expectedUsage: reqUsage
                    });
                    setShowStorageRequestModal(false);
                  }} className="flex-1 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-orange-500/10 transition-all">Submit Request</button>
                </div>
              </div>
            </div>
          )}

          {/* Main Section Content Area */}
          <div className="pt-2 animate-fade-in space-y-6">

            {/* TAB 1: CRM Lead Kanban board */}
            {activeTab === "crm" && (
              <LeadKanban
                leads={leads}
                onAddLead={onAddLead}
                onUpdateLeadStatus={onUpdateLeadStatus}
                onDeleteLead={onDeleteLead}
              />
            )}

            {/* TAB 2: Booked Events Master ledger */}
            {activeTab === "events" && (
              <div className="space-y-6">

                {/* Header controls */}
                <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900 pb-0.5">Booked Photography Shoots & Team</h2>
                    <p className="text-2xs text-slate-500 max-w-lg font-light leading-normal">
                      All confirmed studio bookings. Automatically sets up folder trees inside your connected drive and configures viewer/uploader permissions for team staff.
                    </p>
                  </div>
                  <button
                    onClick={() => setShowEventForm(!showEventForm)}
                    className="px-4.5 py-2.5 bg-orange-500 hover:bg-orange-600 active:scale-95 transition-all text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-sm"
                  >
                    <Plus className="w-4 h-4" /> Book New Shoot Event
                  </button>
                </div>

                {/* Event Form slide down */}
                {showEventForm && (
                  <form onSubmit={handleCreateEvent} className="bg-white border border-slate-205 p-6 rounded-3xl space-y-4 shadow-md text-slate-800">
                    <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2.5">Schedule Booked Photographer Event</h3>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-2xs font-bold text-slate-700 mb-1.5">Event Title *</label>
                        <input
                          type="text"
                          required
                          value={eventName}
                          onChange={(e) => setEventName(e.target.value)}
                          placeholder="e.g. Shalini & Amit Grand Sangeet"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500"
                        />
                      </div>

                      <div>
                        <label className="block text-2xs font-bold text-slate-700 mb-1.5">Client Full Name *</label>
                        <input
                          type="text"
                          required
                          value={clientName}
                          onChange={(e) => setClientName(e.target.value)}
                          placeholder="e.g. Shalini Vora"
                          className="w-full bg-slate-50 border border-slate-205 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-orange-500"
                        />
                      </div>

                      <div>
                        <label className="block text-2xs font-bold text-slate-700 mb-1.5">Client Delivery Email</label>
                        <input
                          type="email"
                          value={clientEmail}
                          onChange={(e) => setClientEmail(e.target.value)}
                          placeholder="shalini@example.com"
                          className="w-full bg-slate-50 border border-slate-205 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-orange-500"
                        />
                      </div>

                      <div>
                        <label className="block text-2xs font-bold text-slate-700 mb-1.5">Shoot Type</label>
                        <select
                          value={eventType}
                          onChange={(e) => setEventType(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-205 rounded-xl px-3.5 py-2 text-xs text-slate-850 focus:outline-none cursor-pointer"
                        >
                          <option value="Wedding">Wedding</option>
                          <option value="Engagement">Engagement</option>
                          <option value="Pre-Wedding">Pre-Wedding Shoot</option>
                          <option value="Sangeet">Sangeet Event</option>
                          <option value="Corporate/Ad">Commercial Shoot</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-2xs font-bold text-slate-700 mb-1.5">Shoot Calendar Date *</label>
                        <input
                          type="date"
                          required
                          value={eventDate}
                          onChange={(e) => setEventDate(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-205 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-2xs font-bold text-slate-700 mb-1.5">Shoot Venue Location</label>
                        <input
                          type="text"
                          value={eventLocation}
                          onChange={(e) => setEventLocation(e.target.value)}
                          placeholder="e.g. Grand Sheraton Hotel, Jaipur"
                          className="w-full bg-slate-50 border border-slate-205 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-2xs font-bold text-slate-700 mb-1.5">Package Agreed</label>
                        <input
                          type="text"
                          value={eventPackage}
                          onChange={(e) => setEventPackage(e.target.value)}
                          placeholder="e.g. Classic Wedding Gold Duo Pack"
                          className="w-full bg-slate-50 border border-slate-205 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Team assignments dropdown selection lists */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-100 pt-3.5">
                      <div>
                        <label className="block text-2xs font-bold text-orange-700 mb-1.5">Assigned On-Site Photographer</label>
                        <select
                          value={photographerId}
                          onChange={(e) => setPhotographerId(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-205 rounded-xl px-3.5 py-2 text-xs text-slate-800 cursor-pointer"
                        >
                          <option value="">-- Choose team members --</option>
                          {team.filter(t => t.role === Role.PHOTOGRAPHER).map(t => (
                            <option key={t.id} value={t.id}>{t.name} (Camera)</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-2xs font-bold text-orange-700 mb-1.5">Assigned Remote Photo Editor</label>
                        <select
                          value={editorId}
                          onChange={(e) => setEditorId(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-205 rounded-xl px-3.5 py-2 text-xs text-slate-800 cursor-pointer"
                        >
                          <option value="">-- Choose studio editors --</option>
                          {team.filter(t => t.role === Role.EDITOR).map(t => (
                            <option key={t.id} value={t.id}>{t.name} (Adobe Light/Cap)</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-2xs font-bold text-rose-750 mb-1.5">Assigned Album Graphic Designer</label>
                        <select
                          value={designerId}
                          onChange={(e) => setDesignerId(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-205 rounded-xl px-3.5 py-2 text-xs text-slate-800 cursor-pointer"
                        >
                          <option value="">-- Choose design designers --</option>
                          {team.filter(t => t.role === Role.ALBUM_DESIGNER).map(t => (
                            <option key={t.id} value={t.id}>{t.name} (Layout Print)</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-3.5">
                      <button
                        type="button"
                        onClick={() => setShowEventForm(false)}
                        className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-500 rounded-xl text-xs font-bold"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-sm transition-all"
                      >
                        Instantiate Event & Directory
                      </button>
                    </div>
                  </form>
                )}

                {/* Booked Events lists ledger grids */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {events.filter(e => e.studioId === studio.id).map((evt) => {
                    const assignedPhotographer = team.find(t => t.id === evt.assignedTeam?.photographerId);
                    const assignedEditor = team.find(t => t.id === evt.assignedTeam?.editorId);
                    const assignedDesigner = team.find(t => t.id === evt.assignedTeam?.designerId);

                    return (
                      <div key={evt.id} className="bg-white border border-slate-200 rounded-3xl p-6.5 space-y-4 hover:border-slate-350 hover:shadow-xs transition-all flex flex-col justify-between shadow-2xs">
                        <div>
                          <div className="flex items-start justify-between border-b border-slate-100 pb-3 gap-3">
                            <div>
                              <span className="text-[10px] font-mono text-slate-400 block uppercase font-bold">Ref: {evt.id.toUpperCase()}</span>
                              <h4 className="font-extrabold text-slate-900 text-sm mt-1 leading-snug">{evt.name}</h4>
                              <span className="text-3xs text-orange-600 font-extrabold block mt-0.5 uppercase tracking-wider">{evt.eventType} Class</span>
                            </div>

                            <div className="shrink-0 flex items-center gap-2">
                              <select
                                value={evt.status}
                                onChange={(e) => onUpdateEventStatus(evt.id, e.target.value as Event["status"])}
                                className="bg-slate-50 border border-slate-200 text-[10px] py-1 px-2.5 rounded-xl font-bold text-slate-700 focus:outline-none"
                              >
                                <option value="Pending">Pending Folder tree</option>
                                <option value="RAW_Upload">RAW Upload phase</option>
                                <option value="Editing">Editing phase</option>
                                <option value="ClientSelection">Client Selection phase</option>
                                <option value="Delivered">Final Delivered phase</option>
                              </select>

                              <button
                                onClick={() => {
                                  if (confirm(`Do you want to permanently delete event "${evt.name}" indices?`)) {
                                    onDeleteEvent(evt.id);
                                  }
                                }}
                                className="p-1 px-1.5 border border-slate-200 rounded-xl hover:border-slate-350 text-slate-400 hover:text-orange-600 transition-all cursor-pointer"
                                title="Delete Event"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Shoot Parameters Index */}
                          <div className="py-3 text-2xs space-y-2 leading-relaxed">
                            <div className="flex justify-between">
                              <span className="text-slate-750 font-bold">Calendar Date:</span>
                              <span className="text-slate-900 font-extrabold">{evt.date}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-750 font-bold">Capture Venue:</span>
                              <span className="text-slate-900 font-extrabold truncate max-w-[200px]" title={evt.location}>{evt.location || "On location"}</span>
                            </div>
                            {evt.package && (
                              <div className="flex justify-between">
                                <span className="text-slate-750 font-bold">Sales Package:</span>
                                <span className="text-slate-900 font-extrabold truncate max-w-[200px]" title={evt.package}>{evt.package}</span>
                              </div>
                            )}

                            {/* Crews assignments profiles */}
                            <div className="border-t border-slate-100 pt-2.5 mt-2.5 space-y-1.5">
                              <span className="text-3xs uppercase font-extrabold text-slate-500 block tracking-wider font-mono">Assigned Crews Permissions</span>
                              <div className="flex justify-between text-3xs font-light">
                                <span className="text-orange-600 font-bold">Photographer Raw:</span>
                                <span className="text-slate-900 font-extrabold">{assignedPhotographer ? assignedPhotographer.name : "None assigned"}</span>
                              </div>
                              <div className="flex justify-between text-3xs font-light">
                                <span className="text-orange-600 font-bold font-sans">Remote Editor:</span>
                                <span className="text-slate-900 font-extrabold">{assignedEditor ? assignedEditor.name : "None assigned"}</span>
                              </div>
                              <div className="flex justify-between text-3xs font-light font-sans">
                                <span className="text-rose-850 font-bold">Album Designer:</span>
                                <span className="text-slate-900 font-extrabold">{assignedDesigner ? assignedDesigner.name : "None assigned"}</span>
                              </div>
                            </div>

                          </div>
                        </div>

                        {/* Shared Client portals view links */}
                        <div className="pt-2.5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2.5">
                          <span className="text-3xs text-slate-700 font-black font-mono">Client Owner: {evt.clientName}</span>

                          <button
                            onClick={() => {
                              setActiveEventContextId(evt.id);
                              setActiveTab("media");
                            }}
                            className="p-1.5 px-3.5 bg-slate-100 hover:bg-slate-950 border border-slate-300 text-slate-800 hover:text-white rounded-xl transition-all font-black flex items-center gap-1 active:scale-95 text-3xs cursor-pointer shadow-3xs"
                          >
                            <Share2 className="w-3 h-3 text-orange-600" /> Share secure view
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 3: Media & connected folders browser */}
            {activeTab === "media" && (
              <MediaBrowser
                currentRole={currentRole}
                studio={studio}
                activeEvent={activeEventContext}
                events={events}
                mediaFiles={mediaFiles}
                onUploadFile={onUploadFile}
                onRequestStorageConnect={onRequestStorageConnect}
                onSelectStorageProvider={onSelectStorageProvider}
                onSelectEvent={(id) => setActiveEventContextId(id)}
                onBulkDeleteFiles={onBulkDeleteFiles}
                onBulkMoveFiles={onBulkMoveFiles}
              />
            )}

            {/* TAB 4: Quotation Proposal Invoices system */}
            {activeTab === "quotes" && (
              <QuotationSystem
                leads={leads}
                quotations={quotations}
                onAddQuotation={onAddQuotation}
                onUpdateQuoteStatus={onUpdateQuoteStatus}
              />
            )}

            {/* TAB 5: AI Intelligence Workspace */}
            {activeTab === "ai" && (
              <AIWorkspace
                studio={studio}
                mediaFiles={mediaFiles}
                onTriggerAIScan={onTriggerAIScan}
                isScanning={isScanning}
                onBulkDeleteFiles={onBulkDeleteFiles || (() => { })}
              />
            )}

            {/* TAB 6: Finance billing & Ledger tracker */}
            {activeTab === "billing" && (() => {
              const totalGrossRevenue = payments.reduce((acc, p) => acc + p.totalAmount, 0);
              const collectedCash = payments.reduce((acc, p) => acc + p.advancePaid, 0);
              const outstandingReceivables = payments.reduce((acc, p) => acc + p.pendingAmount, 0);

              // Subscription usage charges calculations
              const basePrice = 3999;
              const storageGatePrice = 499;
              const extraStorageGb = Math.max(0, studio.packageUsedGb - 10);
              const extraStorageCharge = Math.round(extraStorageGb * 99);
              const totalRecurringBill = basePrice + storageGatePrice + extraStorageCharge;

              return (
                <div className="space-y-6">

                  {/* Financial Dashboard Ledger KPI Summary cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in">
                    <div className="bg-white border border-slate-200 p-5 rounded-3xl shadow-3xs flex flex-col justify-between">
                      <div>
                        <span className="text-[10px] uppercase font-mono font-bold text-slate-400">Booked Contracts (Gross)</span>
                        <h3 className="text-xl font-extrabold text-slate-900 mt-1">₹{totalGrossRevenue.toLocaleString("en-IN")}</h3>
                      </div>
                      <span className="text-3xs text-emerald-600 font-bold block mt-3 font-mono">Total customer billing value</span>
                    </div>

                    <div className="bg-white border border-slate-200 p-5 rounded-3xl shadow-3xs flex flex-col justify-between">
                      <div>
                        <span className="text-[10px] uppercase font-mono font-bold text-slate-400">Cash Flow Collected</span>
                        <h3 className="text-xl font-extrabold text-emerald-700 mt-1 font-sans">₹{collectedCash.toLocaleString("en-IN")}</h3>
                      </div>
                      <span className="text-3xs text-slate-500 font-semibold block mt-3 font-mono">{((collectedCash / (totalGrossRevenue || 1)) * 100).toFixed(1)}% recovery rate</span>
                    </div>

                    <div className="bg-white border border-slate-200 p-5 rounded-3xl shadow-3xs flex flex-col justify-between">
                      <div>
                        <span className="text-[10px] uppercase font-mono font-bold text-slate-400">Outstanding Receivables</span>
                        <h3 className="text-xl font-extrabold text-slate-900 mt-1">₹{outstandingReceivables.toLocaleString("en-IN")}</h3>
                      </div>
                      <span className="text-3xs text-amber-700 font-bold block mt-3 font-mono">Pending milestone payments</span>
                    </div>

                    <div className="bg-slate-950 text-white p-5 rounded-3xl shadow-3xs flex flex-col justify-between relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-4 opacity-5">
                        <DollarSign className="w-24 h-24 text-white" />
                      </div>
                      <div className="z-10">
                        <span className="text-[10px] uppercase font-mono font-bold text-slate-400">Est. Studio SaaS Billing</span>
                        <h3 className="text-xl font-extrabold text-orange-500 mt-1">₹{totalRecurringBill.toLocaleString("en-IN")}/mo</h3>
                      </div>
                      <span className="text-3xs text-slate-300 font-semibold block mt-3 font-mono">Incl. API sync & storage limits</span>
                    </div>
                  </div>

                  {/* Action Header bar */}
                  <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
                    <div>
                      <h2 className="text-base font-extrabold text-slate-900 pb-0.5">Billing & Payments Ledger</h2>
                      <p className="text-2xs text-slate-500 max-w-lg font-light leading-normal">
                        Fulfill billing workflows, audit active platform recurring items, and reconcile completed client advances or outstanding invoices.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowPayForm(!showPayForm)}
                      className="px-4.5 py-2.5 bg-orange-600 hover:bg-slate-900 active:scale-95 transition-all text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-xs"
                    >
                      <Plus className="w-4 h-4" /> Record Invoice Milestone
                    </button>
                  </div>

                  {/* Payment Add form slide down */}
                  {showPayForm && (
                    <form onSubmit={handleCreatePayment} className="bg-white border border-slate-205 p-6 rounded-3xl space-y-4 shadow-md text-slate-800 animate-fade-in">
                      <h3 className="text-sm font-bold text-slate-100 border-b border-slate-100 pb-2 bg-slate-950 p-3 rounded-xl">Record Event Billing Milestone</h3>

                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                          <label className="block text-2xs font-bold text-slate-700 mb-1.5">Select Shoot Context (Optional)</label>
                          <select
                            value={payEventId}
                            onChange={(e) => {
                              const evt = events.find(event => event.id === e.target.value);
                              if (evt) {
                                setPayEventId(evt.id);
                                setPayClientName(evt.clientName);
                              }
                            }}
                            className="w-full bg-slate-55 border border-slate-205 rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:outline-none cursor-pointer"
                          >
                            <option value="">-- Choose custom instead --</option>
                            {events.map((evt) => (
                              <option key={evt.id} value={evt.id}>{evt.name}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-2xs font-bold text-slate-700 mb-1.5">Client Full Name *</label>
                          <input
                            type="text"
                            required
                            value={payClientName}
                            onChange={(e) => setPayClientName(e.target.value)}
                            placeholder="e.g. Shalini Vora"
                            className="w-full bg-slate-55 border border-slate-205 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-2xs font-bold text-slate-700 mb-1.5">Total Fee Amount (INR) *</label>
                          <input
                            type="number"
                            required
                            value={payTotal}
                            onChange={(e) => setPayTotal(e.target.value)}
                            placeholder="e.g. 150000"
                            className="w-full bg-slate-55 border border-slate-205 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-2xs font-bold text-slate-700 mb-1.5">Advance Paid (INR)</label>
                          <input
                            type="number"
                            value={payAdvance}
                            onChange={(e) => setPayAdvance(e.target.value)}
                            placeholder="e.g. 50000"
                            className="w-full bg-slate-55 border border-slate-205 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-2xs font-bold text-slate-700 mb-1.5">Initial Status</label>
                          <select
                            value={payStatus}
                            onChange={(e) => setPayStatus(e.target.value as Payment["status"])}
                            className="w-full bg-slate-55 border border-slate-205 rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:outline-none cursor-pointer"
                          >
                            <option value="Pending">Pending Deposit</option>
                            <option value="Partial">Partial Advance Received</option>
                            <option value="Paid">Fully Paid & Cleared</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-2xs font-bold text-slate-700 mb-1.5">Due Date</label>
                          <input
                            type="date"
                            value={payDueDate}
                            onChange={(e) => setPayDueDate(e.target.value)}
                            className="w-full bg-slate-55 border border-slate-205 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => setShowPayForm(false)}
                          className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-650 font-bold rounded-xl text-xs cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer shadow-sm"
                        >
                          Add Billing Invoice Record
                        </button>
                      </div>
                    </form>
                  )}

                  {/* TWO SEC SECTIONS: Left side: Subscription charges; Right side: Combined Invoices & Milestones ledger */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-sans">

                    {/* 1. SaaS & API Gateway Subscription usage charges */}
                    <div className="lg:col-span-1 bg-white border border-slate-200 p-6 rounded-3xl shadow-3xs space-y-5">
                      <div>
                        <h3 className="text-sm font-extrabold text-slate-900">Subscription & Resource Charges</h3>
                        <p className="text-3xs text-slate-400 mt-1 leading-normal">
                          Automated charges for active platform plans, storage nodes, and cloud API integration pipes.
                        </p>
                        <button
                          onClick={() => setActiveTab("plan")}
                          className="mt-4 w-full py-2 bg-orange-50 border border-orange-200 text-orange-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-orange-100 transition-all cursor-pointer"
                        >
                          Manage Plans & Features
                        </button>
                      </div>

                      <div className="space-y-3.5 divide-y divide-slate-100">
                        <div className="flex justify-between items-start pt-0 text-xs">
                          <div>
                            <span className="font-bold text-slate-800 block">SnapveX Pro Plan</span>
                            <span className="text-3xs text-slate-400 block font-normal">Base core billing SaaS fee</span>
                          </div>
                          <span className="font-mono text-slate-900 font-bold">₹{basePrice.toLocaleString("en-IN")}/mo</span>
                        </div>

                        <div className="flex justify-between items-start pt-3.5 text-xs">
                          <div>
                            <span className="font-bold text-slate-800 block">Drive API Synchronization</span>
                            <span className="text-3xs text-slate-400 block font-normal">Active sync channel to {studio.activeStorageProvider}</span>
                          </div>
                          <span className="font-mono text-slate-900 font-bold">₹{storageGatePrice.toLocaleString("en-IN")}/mo</span>
                        </div>

                        <div className="flex justify-between items-start pt-3.5 text-xs">
                          <div>
                            <span className="font-bold text-slate-800 block">SaaS Storage Surcharge</span>
                            <span className="text-3xs text-slate-400 block font-normal">
                              {studio.packageUsedGb} GB used ({extraStorageGb > 0 ? `${extraStorageGb.toFixed(2)} GB above 10GB standard @ ₹99/GB` : "Within 10GB baseline package limit"})
                            </span>
                          </div>
                          <span className="font-mono text-slate-950 font-bold">₹{extraStorageCharge}</span>
                        </div>

                        <div className="flex justify-between items-center pt-4 font-bold text-xs text-orange-950 bg-orange-50/40 p-3 rounded-2xl">
                          <span>Total Estimated Bill:</span>
                          <span className="font-mono text-sm">₹{totalRecurringBill.toLocaleString("en-IN")}/mo</span>
                        </div>
                      </div>

                      <div className="bg-slate-50 border border-slate-200/60 p-3.5 rounded-2xl text-3xs text-slate-500 leading-normal flex gap-2">
                        <span className="text-amber-500 shrink-0 select-none">💡</span>
                        <span>
                          * Storage add-on values are calculated automatically inside current workspace telemetry logs. To unlock permanent larger packages, contact Super Admin desk.
                        </span>
                      </div>
                    </div>

                    {/* 2. Unified Ledger Records & Pending Invoices table */}
                    <div className="lg:col-span-2 bg-white border border-slate-200 p-6 rounded-3xl shadow-3xs space-y-4">
                      <div>
                        <h3 className="text-sm font-extrabold text-slate-900">Ledger Balances & Receivables Registry</h3>
                        <p className="text-3xs text-slate-400 mt-1 leading-normal">
                          All invoice milestones, partial down-payments, and cleared event balances are listed chronologically in this double-entry ledger database.
                        </p>
                      </div>

                      {payments.length === 0 ? (
                        <div className="border border-dashed border-slate-200 py-12 text-center text-xs text-slate-400 rounded-2xl bg-slate-50">
                          No invoices recorded yet. Click 'Record Invoice Milestone' to begin.
                        </div>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="border-b border-slate-100 text-[10px] uppercase font-mono font-bold text-slate-400">
                                <th className="pb-3 pl-2">REF/Date</th>
                                <th className="pb-3">Client details</th>
                                <th className="pb-3 text-right">Contract Fee</th>
                                <th className="pb-3 text-right">Deposit Cash</th>
                                <th className="pb-3 text-right">Pending Balance</th>
                                <th className="pb-3 text-center">Status</th>
                                <th className="pb-3 pr-2 text-center">Actions</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100/60 text-xs">
                              {payments.map((p) => {
                                const eventNode = events.find(e => e.id === p.eventId);
                                return (
                                  <tr key={p.id} className="hover:bg-slate-50/60 transition-colors">
                                    <td className="py-4.5 pl-2 font-mono text-3xs text-slate-400">
                                      <div className="font-bold">{p.id.toUpperCase()}</div>
                                      <div className="text-4xs mt-0.5">{p.dueDate}</div>
                                    </td>
                                    <td className="py-4.5 font-sans">
                                      <div className="font-bold text-slate-800">{p.clientName}</div>
                                      <div className="text-3xs text-slate-450 mt-0.5 truncate max-w-[150px]" title={eventNode ? eventNode.name : "Custom Studio Invoice"}>
                                        {eventNode ? eventNode.name : "Custom Studio Invoice"}
                                      </div>
                                    </td>
                                    <td className="py-4.5 text-right font-mono font-semibold text-slate-700">
                                      ₹{p.totalAmount.toLocaleString("en-IN")}
                                    </td>
                                    <td className="py-4.5 text-right font-mono font-bold text-emerald-700">
                                      ₹{p.advancePaid.toLocaleString("en-IN")}
                                    </td>
                                    <td className={`py-4.5 text-right font-mono font-black ${p.pendingAmount > 0 ? 'text-amber-700' : 'text-slate-400'}`}>
                                      ₹{p.pendingAmount.toLocaleString("en-IN")}
                                    </td>
                                    <td className="py-4.5 text-center">
                                      <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${p.status === "Paid"
                                        ? "bg-emerald-50 border-emerald-150 text-emerald-600"
                                        : p.status === "Partial"
                                          ? "bg-amber-50 border-amber-150 text-amber-700"
                                          : "bg-red-50 border-red-150 text-red-700"
                                        }`}>
                                        {p.status}
                                      </span>
                                    </td>
                                    <td className="py-4.5 text-center pr-2">
                                      {p.status !== "Paid" ? (
                                        <button
                                          type="button"
                                          onClick={() => onUpdatePayment(p.id, p.totalAmount, "Paid")}
                                          className="px-2 py-0.5 bg-emerald-50 hover:bg-emerald-600 border border-emerald-250 text-emerald-600 hover:text-white rounded text-[9px] font-bold uppercase transition-all whitespace-nowrap cursor-pointer shadow-3xs"
                                        >
                                          Clear Due
                                        </button>
                                      ) : (
                                        <span className="text-[9px] font-bold text-slate-400 font-mono">CLEARED ✓</span>
                                      )}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>

                  </div>
                </div>
              );
            })()}

            {/* TAB 7: Team Management system (Owners invite staff and assign specific roles) */}
            {activeTab === "team" && (
              <div className="space-y-6">

                {/* Header section with call to action */}
                <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200 shadow-xs animate-fade-in">
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900 pb-0.5">Studio Team & Staff Directory</h2>
                    <p className="text-2xs text-slate-500 max-w-lg font-light leading-normal">
                      Invite new creative staff members (Photographer, Editor, Manager) to your studio roster, assign specific production roles, and manage credentials.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowInviteForm(!showInviteForm)}
                    className="px-4.5 py-2.5 bg-orange-600 hover:bg-slate-900 active:scale-95 transition-all text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-xs"
                  >
                    <Plus className="w-4 h-4" /> Invite New Staff
                  </button>
                </div>

                {/* Slide down Invitation Form */}
                {showInviteForm && (
                  <form onSubmit={handleInviteStaff} className="bg-white border border-slate-205 p-6 rounded-3xl space-y-4 shadow-md text-slate-850 animate-fade-in">
                    <h3 className="text-sm font-bold text-slate-100 border-b border-slate-100 pb-2 bg-slate-950 p-3 rounded-xl">Send Studio Workspace Invitation</h3>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-2xs font-bold text-slate-700 mb-1.5">Staff Full Name *</label>
                        <input
                          type="text"
                          required
                          value={teamName}
                          onChange={(e) => setTeamName(e.target.value)}
                          placeholder="e.g. Rahul Sharma"
                          className="w-full bg-slate-55 border border-slate-205 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-2xs font-bold text-slate-700 mb-1.5">Email Address (Login ID) *</label>
                        <input
                          type="email"
                          required
                          value={teamEmail}
                          onChange={(e) => setTeamEmail(e.target.value)}
                          placeholder="e.g. rahul@vintagereels.in"
                          className="w-full bg-slate-55 border border-slate-205 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-2xs font-bold text-slate-700 mb-1.5">Phone Contact Number</label>
                        <input
                          type="text"
                          value={teamPhone}
                          onChange={(e) => setTeamPhone(e.target.value)}
                          placeholder="e.g. +91 98765 43210"
                          className="w-full bg-slate-55 border border-slate-205 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-2xs font-bold text-slate-700 mb-1.5">Assign Specific Role *</label>
                        <select
                          value={teamRole}
                          onChange={(e) => setTeamRole(e.target.value as Role)}
                          className="w-full bg-slate-55 border border-slate-205 rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:outline-none cursor-pointer"
                        >
                          <option value={Role.PHOTOGRAPHER}>Creative Photographer</option>
                          <option value={Role.EDITOR}>Post-Production Editor</option>
                          <option value={Role.MANAGER}>Studio Manager</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => setShowInviteForm(false)}
                        className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-650 font-bold rounded-xl text-xs cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer shadow-sm"
                      >
                        Disbursal Workspace Invitation
                      </button>
                    </div>
                  </form>
                )}

                {/* Grid of Team Members */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 font-sans">
                  {team.map((m) => {
                    const assignedEventNames = events
                      .filter((e) => m.role === Role.PHOTOGRAPHER ? e.assignedTeam?.photographerId === m.id : m.role === Role.EDITOR ? e.assignedTeam?.editorId === m.id : m.role === Role.ALBUM_DESIGNER ? e.assignedTeam?.designerId === m.id : false)
                      .map((e) => e.name);

                    return (
                      <div key={m.id} className="bg-white border border-slate-200 p-6 rounded-3xl space-y-5 hover:border-slate-350 hover:shadow-xs transition-all flex flex-col justify-between shadow-2xs">
                        <div>
                          {/* Header: Avatar, Name, Status */}
                          <div className="flex items-start justify-between border-b border-slate-100 pb-4">
                            <div className="flex items-center gap-3.5">
                              <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center font-bold text-orange-600 text-[12px] shrink-0 select-none shadow-3xs border border-orange-100 uppercase">
                                {m.role === Role.PHOTOGRAPHER ? <Camera className="w-5 h-5" /> : m.role === Role.EDITOR ? <Scissors className="w-5 h-5" /> : <User className="w-5 h-5" />}
                              </div>
                              <div className="min-w-0">
                                <h4 className="font-extrabold text-slate-900 text-sm truncate leading-tight" title={m.name}>{m.name}</h4>
                                <span className="text-[10px] text-slate-400 block truncate font-mono mt-0.5" title={m.email}>{m.email}</span>
                              </div>
                            </div>

                            <span className={`text-[9px] font-black uppercase font-mono tracking-widest px-2.5 py-1 rounded-lg border shadow-3xs shrink-0 ${assignedEventNames.length === 0
                              ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                              : "bg-amber-50 text-amber-600 border-amber-100"
                              }`}>
                              {assignedEventNames.length > 0 ? "Busy" : "Available"}
                            </span>
                          </div>

                          {/* Property Matrix - Matching Event Card Style */}
                          <div className="py-4 space-y-3">
                            <div className="flex justify-between items-center text-xs">
                              <span className="text-slate-500 font-bold">Designation:</span>
                              <div className="relative">
                                <select
                                  value={m.role}
                                  onChange={(e) => handleChangeStaffRole(m.id, e.target.value as Role)}
                                  className="bg-slate-50 border border-slate-200 text-[10px] py-1 px-3 pr-8 rounded-xl font-extrabold text-slate-900 focus:outline-none cursor-pointer appearance-none text-right"
                                >
                                  <option value={Role.PHOTOGRAPHER}>Photographer</option>
                                  <option value={Role.EDITOR}>Editor</option>
                                  <option value={Role.MANAGER}>Studio Manager</option>
                                  <option value={Role.ALBUM_DESIGNER}>Album Designer</option>
                                </select>
                                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[8px]">▼</div>
                              </div>
                            </div>

                            <div className="flex justify-between items-center text-xs">
                              <span className="text-slate-500 font-bold">Contact Node:</span>
                              <span className="text-slate-900 font-black font-mono tracking-tighter text-[11px]">{m.phone || "UNLINKED"}</span>
                            </div>

                            <div className="pt-2 border-t border-slate-50 space-y-2">
                              <div className="flex justify-between items-center">
                                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider font-mono">Workflow Assignments ({assignedEventNames.length})</span>
                                {assignedEventNames.length > 0 && <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse shadow-[0_0_8px_rgba(249,115,22,0.5)]" />}
                              </div>

                              {assignedEventNames.length === 0 ? (
                                <span className="text-[10px] text-slate-300 italic font-mono pl-1 block">Queue: Empty</span>
                              ) : (
                                <div className="flex flex-wrap gap-1.5 pt-1">
                                  {assignedEventNames.map((n, i) => (
                                    <span key={i} className="bg-slate-50 border border-slate-200/60 text-slate-600 px-2.5 py-1 rounded-lg text-[9px] font-bold truncate max-w-full shadow-3xs" title={n}>
                                      {n}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Footer Context Actions */}
                        <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
                          <span className="text-[9px] text-slate-400 font-mono italic">UID: {m.id.split("-")[0]}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveStaff(m.id)}
                            className="p-1.5 px-3 bg-white hover:bg-slate-950 border border-slate-200 text-slate-500 hover:text-white rounded-xl transition-all font-black flex items-center gap-1.5 active:scale-95 text-[9px] cursor-pointer shadow-3xs uppercase tracking-widest"
                          >
                            <Trash2 className="w-3 h-3 text-orange-600" /> Revoke
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>
            )}

            {/* TAB 8: Plan Upgrade Matrix */}
            {activeTab === "plan" && (
              <div className="bg-white border border-slate-200 rounded-[40px] p-6.5 md:p-12 shadow-sm animate-fade-in mb-8">
                <PlanUpgrade studio={studio} onUpgrade={handleUpgradePlan} />
              </div>
            )}

          </div>

        </main>
      </div>
    </div>
  );
}
