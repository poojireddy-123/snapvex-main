import React from "react";
import { Studio, SupportTicket, ActivityLog, StorageRequest, StorageAuditLog } from "../types";
import { Shield, Check, X, HardDrive, MessageSquare, Plus, Sliders, Users, Server, AlertTriangle } from "lucide-react";

interface SuperAdminProps {
  studios: Studio[];
  tickets: SupportTicket[];
  logs: ActivityLog[];
  onApproveStudio: (studioId: string) => void;
  onApproveStorageRequest: (studioId: string, provider: "GoogleDrive" | "OneDrive") => void;
  onGrantExtraStorage: (studioId: string, newLimitGb: number) => void;
  onResolveTicket: (ticketId: string) => void;
  onUpdateStudioProvider: (studioId: string, provider: "Platform" | "GoogleDrive" | "OneDrive") => void;
  // SaaS Storage Monitoring
  storageRequests: StorageRequest[];
  storageAuditLogs: StorageAuditLog[];
  onProcessStorageRequest: (reqId: string, approved: boolean) => void;
}

export default function SuperAdminDashboard({
  studios,
  tickets,
  logs,
  onApproveStudio,
  onApproveStorageRequest,
  onGrantExtraStorage,
  onResolveTicket,
  onUpdateStudioProvider,
  storageRequests,
  storageAuditLogs,
  onProcessStorageRequest
}: SuperAdminProps) {
  const [view, setView] = React.useState<"overview" | "storage">("overview");
  const [selectedStudioId, setSelectedStudioId] = React.useState<string | null>(null);
  const [showGrantModal, setShowGrantModal] = React.useState(false);
  const [customGrantGb, setCustomGrantGb] = React.useState(50);

  // Compute super admin stats
  const totalStudios = studios.length;
  const approvedStudios = studios.filter((s) => s.status === "Approved").length;
  const pendingStudios = studios.filter((s) => s.status === "Pending");
  const totalStorageGb = studios.reduce((acc, s) => acc + s.packageLimitGb, 0);
  const totalStorageUsedGb = parseFloat(studios.reduce((acc, s) => acc + s.packageUsedGb, 0).toFixed(1));

  // Find all pending drive connection requests across approved studios
  const pendingDriveRequests = studios.filter(
    (s) => s.status === "Approved" && s.googleDriveRequestStatus === "Pending"
  );
  const pendingOneDriveRequests = studios.filter(
    (s) => s.status === "Approved" && s.oneDriveRequestStatus === "Pending"
  );

  return (
    <div id="super-admin-dashboard" className="space-y-8 animate-fade-in text-slate-900">
      {/* Tab Switcher */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setView("overview")}
          className={`px-8 py-4 text-xs font-black uppercase tracking-widest transition-all ${view === "overview" ? "text-orange-600 border-b-2 border-orange-500 bg-orange-50" : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"}`}
        >
          General Overview
        </button>
        <button
          onClick={() => setView("storage")}
          className={`px-8 py-4 text-xs font-black uppercase tracking-widest transition-all ${view === "storage" ? "text-orange-600 border-b-2 border-orange-500 bg-orange-50" : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"}`}
        >
          Storage Monitoring
        </button>
      </div>

      {view === "overview" && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm group hover:border-orange-200 transition-all">
              <div className="flex items-center justify-between text-slate-500 capitalize">
                <span className="text-xs font-bold tracking-wider uppercase font-mono">Active Studios</span>
                <Users className="w-5 h-5 text-orange-500" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-black text-slate-900">{approvedStudios}</span>
                <span className="text-xs font-bold text-slate-400">of {totalStudios} registered</span>
              </div>
              <p className="text-xs text-slate-500 mt-3 flex items-center gap-1.5">
                {pendingStudios.length > 0 ? (
                  <span className="text-orange-600 font-bold bg-orange-50 px-2.5 py-1 rounded-lg border border-orange-100 flex items-center gap-1.5 animate-pulse">
                    <AlertTriangle className="w-3.5 h-3.5" /> {pendingStudios.length} awaiting review
                  </span>
                ) : (
                  <span className="text-emerald-600 font-bold bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100 flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5" /> All studio registration approved
                  </span>
                )}
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm group hover:border-orange-200 transition-all">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-bold tracking-wider uppercase font-mono">Combined Storage Limit</span>
                <Server className="w-5 h-5 text-orange-500" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-black text-slate-900">{totalStorageGb} GB</span>
              </div>
              <p className="text-xs text-slate-400 mt-3 font-medium">Combined bandwidth limit for all studios</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm group hover:border-orange-200 transition-all">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-bold tracking-wider uppercase font-mono">Storage Space Used</span>
                <HardDrive className="w-5 h-5 text-orange-500" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-black text-slate-900">{totalStorageUsedGb} GB</span>
                <span className="text-xs font-bold text-slate-400">({((totalStorageUsedGb / totalStorageGb) * 100).toFixed(0)}%)</span>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full mt-4 overflow-hidden">
                <div
                  className="bg-orange-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, (totalStorageUsedGb / totalStorageGb) * 100)}%` }}
                />
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm group hover:border-orange-200 transition-all">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-bold tracking-wider uppercase font-mono">Pending Requests</span>
                <Shield className="w-5 h-5 text-orange-500" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-black text-slate-900">
                  {pendingStudios.length + pendingDriveRequests.length + pendingOneDriveRequests.length}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-3 font-medium">Required approvals for Drive / Studio registrations</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-8">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Users className="w-4 h-4 text-orange-500" /> Pending Registrations
                  </h3>
                </div>

                {pendingStudios.length === 0 ? (
                  <div className="text-center py-6 text-neutral-500 text-xs">No new registrations.</div>
                ) : (
                  <div className="space-y-4">
                    {pendingStudios.map((studio) => (
                      <div key={studio.id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-4">
                        <div>
                          <h4 className="font-bold text-sm text-slate-900">{studio.name}</h4>
                          <p className="text-slate-500 text-xs mt-0.5">{studio.ownerEmail}</p>
                        </div>
                        <button
                          onClick={() => onApproveStudio(studio.id)}
                          className="px-3.5 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-xs font-bold shadow-sm transition-all"
                        >
                          Approve
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-8">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <h3 className="text-base font-bold text-slate-900 mb-4 border-b border-slate-100 pb-3 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-orange-500" /> Support Tickets
                </h3>
                {tickets.length === 0 ? (
                  <div className="text-center py-6 text-neutral-500 text-xs">No active support tickets.</div>
                ) : (
                  <div className="space-y-4">
                    {tickets.map((ticket) => (
                      <div key={ticket.id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                        <div className="flex justify-between items-start">
                          <span className="text-2xs font-mono font-bold text-orange-600">{ticket.studioName}</span>
                          <span className={`text-3xs font-bold px-1.5 py-0.5 rounded ${ticket.status === "Open" ? "bg-orange-100 text-orange-600" : "bg-slate-200 text-slate-500"}`}>{ticket.status}</span>
                        </div>
                        <h5 className="text-xs font-bold text-slate-900">{ticket.subject}</h5>
                        <p className="text-[10px] text-slate-500 italic">"{ticket.issue}"</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {view === "storage" && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
            <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-lg font-black text-slate-900 flex items-center gap-3">
                <HardDrive className="w-5 h-5 text-orange-500" /> Storage Capacity Monitor
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50">
                    <th className="px-8 py-4 text-[10px] uppercase font-black tracking-widest text-slate-400">Studio Name</th>
                    <th className="px-6 py-4 text-[10px] uppercase font-black tracking-widest text-slate-400">Plan</th>
                    <th className="px-6 py-4 text-[10px] uppercase font-black tracking-widest text-slate-400">Usage</th>
                    <th className="px-8 py-4 text-[10px] uppercase font-black tracking-widest text-slate-400">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {studios.filter(s => s.status === "Approved").map(studio => {
                    const limit = studio.packageLimitGb + studio.extraStorageGb;
                    const percent = (studio.packageUsedGb / limit) * 100;
                    return (
                      <tr key={studio.id} className="hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-0">
                        <td className="px-8 py-5">
                          <div className="font-bold text-slate-900 text-sm">{studio.name}</div>
                          <div className="text-[10px] text-slate-500 font-mono">{studio.ownerEmail}</div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="text-xs font-black text-orange-600 uppercase tracking-widest">{studio.currentPlan}</div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-bold text-slate-900 font-mono">{studio.packageUsedGb}GB</span>
                            <div className="w-20 bg-slate-100 h-1 rounded-full"><div className="bg-orange-500 h-full rounded-full transition-all" style={{ width: `${Math.min(100, percent)}%` }} /></div>
                            <span className="text-[10px] font-bold text-slate-500">{percent.toFixed(0)}%</span>
                          </div>
                        </td>
                        <td className="px-8 py-5">
                          <button
                            onClick={() => { setSelectedStudioId(studio.id); setShowGrantModal(true); }}
                            className="px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-[10px] font-black uppercase tracking-widest transition-all shadow-sm"
                          >
                            Grant Extra
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white border border-slate-200 rounded-3xl p-8 space-y-6 shadow-sm">
              <h4 className="text-md font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                <Shield className="w-4 h-4 text-orange-500" /> Pending Requests
              </h4>
              <div className="space-y-4">
                {storageRequests.filter(r => r.status === "Pending").map(req => (
                  <div key={req.id} className="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                    <div className="flex justify-between items-start">
                      <div className="text-[10px] font-black text-orange-600 uppercase tracking-widest">{req.studioName}</div>
                      <div className="text-[10px] font-bold text-slate-400 uppercase">{req.dateCreated}</div>
                    </div>
                    <div className="text-lg font-black text-slate-900 tracking-tighter">+{req.requestedGb}GB Requested</div>
                    <div className="p-3 bg-white rounded-xl text-xs text-slate-600 border border-slate-200">"{req.reason}"</div>
                    <div className="flex gap-2">
                      <button onClick={() => onProcessStorageRequest(req.id, true)} className="flex-1 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-sm">Approve</button>
                      <button onClick={() => onProcessStorageRequest(req.id, false)} className="flex-1 py-2 bg-slate-200 text-slate-600 hover:bg-slate-300 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">Reject</button>
                    </div>
                  </div>
                ))}
                {storageRequests.filter(r => r.status === "Pending").length === 0 && <div className="text-center py-12 text-slate-400 text-xs font-medium">No pending storage requests.</div>}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-3xl p-8 space-y-6 overflow-hidden shadow-sm">
              <h4 className="text-md font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                <Sliders className="w-4 h-4 text-orange-500" /> Capacity Audit Log
              </h4>
              <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 scrollbar-none">
                {storageAuditLogs.map(log => (
                  <div key={log.id} className="p-4 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between hover:border-orange-100 transition-colors">
                    <div>
                      <div className="text-xs font-bold text-slate-900 uppercase tracking-wider">{log.action} Storage</div>
                      <div className="text-[10px] text-slate-500 font-mono">{log.adminEmail}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-black text-emerald-600 font-mono">+{log.amountGb}GB</div>
                      <div className="text-[9px] text-slate-400 font-bold">{log.timestamp.split(' ')[0]}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {showGrantModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setShowGrantModal(false)} />
          <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-[40px] p-10 shadow-3xl space-y-8">
            <h3 className="text-2xl font-black text-slate-900 tracking-tighter">Grant Extra Storage</h3>
            <div className="space-y-6">
              <div className="grid grid-cols-4 gap-3">
                {[10, 25, 50, 100].map(amt => (
                  <button key={amt} onClick={() => setCustomGrantGb(amt)} className={`py-3 rounded-2xl text-xs font-black border transition-all ${customGrantGb === amt ? 'bg-orange-500 border-orange-500 text-white shadow-lg shadow-orange-500/20' : 'bg-slate-50 border-slate-200 text-slate-500 hover:border-orange-200'}`}>+{amt}GB</button>
                ))}
              </div>
              <input type="number" value={customGrantGb} onChange={(e) => setCustomGrantGb(Number(e.target.value))} className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-900 font-black text-lg focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all" />
            </div>
            <div className="flex gap-4">
              <button onClick={() => setShowGrantModal(false)} className="flex-1 py-4 bg-slate-100 text-slate-500 hover:text-slate-900 rounded-2xl text-xs font-black uppercase tracking-widest transition-all">Cancel</button>
              <button onClick={() => { if (selectedStudioId) onGrantExtraStorage(selectedStudioId, customGrantGb); setShowGrantModal(false); }} className="flex-1 py-4 bg-orange-500 hover:bg-orange-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-xl shadow-orange-500/20">Confirm Grant</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
