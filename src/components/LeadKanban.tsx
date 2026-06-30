import React, { useState } from "react";
import { Lead, LeadStatus } from "../types";
import { Plus, MoveRight, ArrowLeftRight, Trash2, Calendar, User, MessageCircle, Instagram, Globe, Facebook, FileText, CheckCircle, Download } from "lucide-react";

interface LeadKanbanProps {
  leads: Lead[];
  onAddLead: (lead: Omit<Lead, "id" | "dateCreated">) => void;
  onUpdateLeadStatus: (leadId: string, newStatus: LeadStatus) => void;
  onDeleteLead: (leadId: string) => void;
}

export default function LeadKanban({ leads, onAddLead, onUpdateLeadStatus, onDeleteLead }: LeadKanbanProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [clientName, setClientName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [source, setSource] = useState<Lead["source"]>("Website");
  const [budget, setBudget] = useState("");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<LeadStatus>(LeadStatus.NEW_LEAD);

  const exportToCSV = () => {
    const headers = ["ID", "Client Name", "Email", "Phone", "Source", "Status", "Date Created", "Budget (INR)", "Notes"];
    const rows = leads.map(l => [
      l.id,
      `"${l.clientName.replace(/"/g, '""')}"`,
      l.email || "",
      l.phone || "",
      l.source,
      l.status,
      l.dateCreated,
      l.budget || "",
      `"${(l.notes || "").replace(/"/g, '""')}"`
    ]);
    const csvContent = "\uFEFF" + [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `snapvex_lead_registry_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const [activeStatus, setActiveStatus] = useState<LeadStatus>(LeadStatus.NEW_LEAD);

  const columns: { label: LeadStatus; color: string; hoverColor: string; bgSelected: string; borderSelected: string; badge: string }[] = [
    { label: LeadStatus.NEW_LEAD, color: "bg-orange-500", hoverColor: "hover:bg-slate-50", bgSelected: "bg-orange-50/50 text-orange-950 border-orange-200", borderSelected: "border-orange-500", badge: "bg-orange-100 text-orange-700 border-orange-200" },
    { label: LeadStatus.FOLLOW_UP, color: "bg-slate-800", hoverColor: "hover:bg-slate-50", bgSelected: "bg-slate-50/50 text-slate-950 border-slate-200", borderSelected: "border-slate-800", badge: "bg-slate-100 text-slate-700 border-slate-200" },
    { label: LeadStatus.INTERESTED, color: "bg-orange-600", hoverColor: "hover:bg-slate-50", bgSelected: "bg-orange-600/5 text-orange-950 border-orange-200", borderSelected: "border-orange-600", badge: "bg-orange-50 text-orange-700 border-orange-200" },
    { label: LeadStatus.QUOTATION_SENT, color: "bg-orange-400", hoverColor: "hover:bg-slate-50", bgSelected: "bg-orange-50/30 text-orange-950 border-orange-100", borderSelected: "border-orange-400", badge: "bg-orange-50 text-orange-600 border-orange-100" },
    { label: LeadStatus.BOOKED, color: "bg-emerald-500", hoverColor: "hover:bg-slate-50", bgSelected: "bg-emerald-50/50 text-emerald-950 border-emerald-200", borderSelected: "border-emerald-500", badge: "bg-emerald-100 text-emerald-700 border-emerald-200" },
    { label: LeadStatus.LOST, color: "bg-slate-400", hoverColor: "hover:bg-slate-50", bgSelected: "bg-slate-100/70 text-slate-900 border-slate-300", borderSelected: "border-slate-500", badge: "bg-slate-100 text-slate-700 border-slate-200" },
  ];

  const handleCreateLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName) return;
    onAddLead({
      clientName,
      email,
      phone,
      source,
      status,
      budget: budget ? parseFloat(budget) : undefined,
      notes,
    });
    // Reset form
    setClientName("");
    setEmail("");
    setPhone("");
    setBudget("");
    setNotes("");
    setShowAddForm(false);
  };

  const getSourceIcon = (src: Lead["source"]) => {
    switch (src) {
      case "WhatsApp":
        return <MessageCircle className="w-3.5 h-3.5 text-emerald-600 mb-0.5" />;
      case "Instagram":
        return <Instagram className="w-3.5 h-3.5 text-pink-600 mb-0.5" />;
      case "Website":
        return <Globe className="w-3.5 h-3.5 text-orange-600 mb-0.5" />;
      case "Facebook":
        return <Facebook className="w-3.5 h-3.5 text-blue-600 mb-0.5" />;
      default:
        return <User className="w-3.5 h-3.5 text-slate-400 mb-0.5" />;
    }
  };

  return (
    <div id="lead-kanban-module" className="space-y-6 text-slate-800">

      {/* Action Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 pb-0.5">
            Inquiries & Leads Board
          </h2>
          <p className="text-[11px] text-slate-500 max-w-lg font-medium leading-relaxed">
            Track client inquiries here as they move from first contact to confirmed bookings. Once they are marked as Booked, a shoot event is automatically created.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={exportToCSV}
            className="px-4.5 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 active:scale-95 transition-all text-slate-700 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-2xs"
            title="Download full lead database as standard CSV format"
          >
            <Download className="w-4 h-4 text-orange-600" /> Export CSV
          </button>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-4.5 py-2.5 bg-orange-600 hover:bg-orange-700 active:scale-95 transition-all text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" /> Add New Inquiry
          </button>
        </div>
      </div>

      {/* Add Lead Form Slide-down */}
      {showAddForm && (
        <form onSubmit={handleCreateLead} className="p-6 bg-white border border-slate-200 rounded-3xl space-y-4 animate-fade-in text-slate-800 shadow-md">
          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2.5">Add a New Client Inquiry</h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-2xs font-bold text-slate-700 mb-1">Client Name *</label>
              <input
                type="text"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="e.g. Shalini & Amit Wedding"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
            </div>
            <div>
              <label className="block text-2xs font-bold text-slate-700 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. shalini@example.com"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
            </div>
            <div>
              <label className="block text-2xs font-bold text-slate-700 mb-1">Phone *</label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. +91 90022 XXXXX"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-2xs font-bold text-slate-700 mb-1">Where did they find you?</label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value as Lead["source"])}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-orange-500 cursor-pointer"
              >
                <option value="Website">Website</option>
                <option value="WhatsApp">WhatsApp</option>
                <option value="Instagram">Instagram</option>
                <option value="Facebook">Facebook</option>
                <option value="Manual Entry">Manual Entry</option>
              </select>
            </div>
            <div>
              <label className="block text-2xs font-bold text-slate-700 mb-1">Estimated Budget (INR)</label>
              <input
                type="number"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="e.g. 150000"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
            </div>
            <div>
              <label className="block text-2xs font-bold text-slate-700 mb-1">Starting Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as LeadStatus)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-orange-500 cursor-pointer"
              >
                <option value={LeadStatus.NEW_LEAD}>New Lead</option>
                <option value={LeadStatus.FOLLOW_UP}>Follow Up</option>
                <option value={LeadStatus.INTERESTED}>Interested</option>
                <option value={LeadStatus.QUOTATION_SENT}>Quotation Sent</option>
                <option value={LeadStatus.BOOKED}>Booked</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-2xs font-bold text-slate-700 mb-1">Inquiry Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Venue location, shoot package ideas, style preferences, etc..."
              rows={2}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-orange-500 resize-none leading-relaxed"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-1.5 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4.5 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              Save Inquiry
            </button>
          </div>
        </form>
      )}

      {/* Tab select view split layout */}
      <div className="flex flex-col md:flex-row gap-6">
        {/* Left Sidebar: Status Switcher buttons */}
        <div className="w-full md:w-72 shrink-0 flex flex-col gap-2.5">
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-700 font-mono block pl-2 font-black">
            Status Pipelines
          </span>
          <div className="bg-white border border-slate-200 rounded-3xl p-3 shadow-2xs space-y-1.5">
            {columns.map((col) => {
              const colLeads = leads.filter((l) => l.status === col.label);
              const isSelected = activeStatus === col.label;
              return (
                <button
                  key={col.label}
                  type="button"
                  onClick={() => setActiveStatus(col.label)}
                  className={`w-full flex items-center justify-between p-3.5 rounded-2xl text-xs font-bold transition-all border text-left cursor-pointer ${isSelected
                    ? `${col.bgSelected} border-slate-350 shadow-3xs scale-[1.02]`
                    : "bg-transparent hover:bg-slate-100 border-transparent text-slate-800 hover:text-slate-950 font-black"
                    }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${col.color} ${isSelected && col.label === LeadStatus.NEW_LEAD ? "animate-pulse" : ""
                      }`} />
                    <span className="truncate text-[11px] uppercase font-mono font-black tracking-wide">
                      {col.label === LeadStatus.NEW_LEAD ? "New Lead" :
                        col.label === LeadStatus.FOLLOW_UP ? "Follow Up" :
                          col.label === LeadStatus.INTERESTED ? "Interested" :
                            col.label === LeadStatus.QUOTATION_SENT ? "Quote Sent" :
                              col.label === LeadStatus.BOOKED ? "Booked" : "Lost"}
                    </span>
                  </div>
                  <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border shadow-3xs shrink-0 ${col.badge}`}>
                    {colLeads.length}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Pane: Selected Column leads list/grid */}
        <div className="flex-1 min-w-0">
          {columns.map((col) => {
            if (col.label !== activeStatus) return null;
            const colLeads = leads.filter((l) => l.status === col.label);
            return (
              <div key={col.label} className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col gap-5 min-h-[500px]">
                {/* Header details */}
                <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <span className={`w-3.5 h-3.5 rounded-full ${col.color} ${col.label === LeadStatus.NEW_LEAD ? "animate-pulse" : ""
                      }`} />
                    <h3 className="text-sm font-extrabold text-slate-905 uppercase font-mono tracking-wider">
                      {col.label} Pipeline Active Inquiries
                    </h3>
                  </div>
                  <span className={`text-xs font-bold font-mono px-3 py-1 rounded-xl border ${col.badge}`}>
                    {colLeads.length} Profile{colLeads.length !== 1 ? "s" : ""}
                  </span>
                </div>

                {/* Sublist grid/list views */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1">
                  {colLeads.length === 0 ? (
                    <div className="col-span-full border border-dashed border-slate-200 rounded-3xl py-16 px-4 text-center text-xs text-slate-450 font-bold flex flex-col items-center justify-center gap-2">
                      <div className={`w-10 h-10 rounded-full ${col.bgSelected} border border-slate-200 flex items-center justify-center opacity-70`}>
                        <CheckCircle className="w-5 h-5 text-slate-500" />
                      </div>
                      <p className="text-slate-500 font-bold font-sans mt-2 text-[12.5px]">No inquiries in this stage</p>
                      <p className="text-[10px] text-slate-400 font-light font-sans max-w-xs leading-normal">
                        There are currently no active inquiries in this status stage. Create a new lead or shift a lead status to this stage to view.
                      </p>
                    </div>
                  ) : (
                    colLeads.map((lead) => (
                      <div key={lead.id} className="bg-slate-50/40 border border-slate-200 hover:border-orange-300 rounded-3xl p-5 space-y-4 relative hover:shadow-xs hover:bg-white transition-all duration-300 group flex flex-col justify-between">
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <span className="text-sm font-black text-slate-900 group-hover:text-orange-600 transition-colors break-words leading-snug">{lead.clientName}</span>
                            <div className="shrink-0 pt-0.5 bg-white border border-slate-150 p-1.5 rounded-xl shadow-3xs">
                              {getSourceIcon(lead.source)}
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {lead.budget && (
                              <div className="text-2xs font-extrabold text-orange-700 bg-orange-50/50 inline-block px-3 py-1 rounded-xl border border-orange-150/30">
                                Budget: ₹{lead.budget.toLocaleString("en-IN")}
                              </div>
                            )}
                            <div className="text-2xs font-bold text-slate-650 bg-slate-50 inline-block px-3 py-1 rounded-xl border border-slate-150">
                              Source: {lead.source}
                            </div>
                          </div>

                          {lead.notes && (
                            <div className="bg-white border border-slate-150/50 rounded-2xl p-3.5">
                              <p className="text-[11.5px] text-slate-600 leading-relaxed font-normal">
                                {lead.notes}
                              </p>
                            </div>
                          )}

                          {/* Contact detailed information */}
                          <div className="pt-1.5 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px] font-mono text-slate-500 font-bold">
                            {lead.email && <div className="truncate flex items-center gap-1.5"><span>📧</span> <span className="truncate">{lead.email}</span></div>}
                            {lead.phone && <div className="truncate flex items-center gap-1.5"><span>📞</span> <span className="truncate">{lead.phone}</span></div>}
                          </div>
                        </div>

                        <div className="border-t border-slate-100/80 pt-4 mt-1 flex items-center justify-between gap-1.5">
                          <div className="text-[10px] font-black text-slate-500 flex items-center gap-1.5 font-mono">
                            <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" /> {new Date(lead.dateCreated).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}
                          </div>

                          <div className="flex items-center gap-2">
                            {/* Left-right shift pickers */}
                            <select
                              value={lead.status}
                              onChange={(e) => onUpdateLeadStatus(lead.id, e.target.value as LeadStatus)}
                              className="bg-white border border-slate-205 rounded-xl text-[10.5px] text-slate-700 py-1 px-2.5 font-bold cursor-pointer hover:bg-slate-50 focus:outline-none focus:ring-1 focus:ring-orange-500 shadow-3xs"
                            >
                              <option value={LeadStatus.NEW_LEAD}>New Lead</option>
                              <option value={LeadStatus.FOLLOW_UP}>Follow-up</option>
                              <option value={LeadStatus.INTERESTED}>Interested</option>
                              <option value={LeadStatus.QUOTATION_SENT}>Quote Sent</option>
                              <option value={LeadStatus.BOOKED}>Booked</option>
                              <option value={LeadStatus.LOST}>Lost</option>
                            </select>

                            <button
                              onClick={() => onDeleteLead(lead.id)}
                              className="text-slate-400 hover:text-orange-600 p-2 transition-colors cursor-pointer shrink-0 hover:bg-orange-50/50 rounded-xl"
                              title="Delete Lead"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
