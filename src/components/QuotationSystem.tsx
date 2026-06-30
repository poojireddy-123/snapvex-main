import React, { useState } from "react";
import { Quotation, QuotationItem, Lead } from "../types";
import { Plus, Trash2, Mail, MessageCircle, FileText, Download, Check, Sparkles } from "lucide-react";

interface QuotationProps {
  leads: Lead[];
  quotations: Quotation[];
  onAddQuotation: (quote: Omit<Quotation, "id" | "dateCreated">) => void;
  onUpdateQuoteStatus: (quoteId: string, status: Quotation["status"]) => void;
}

export default function QuotationSystem({ leads, quotations, onAddQuotation, onUpdateQuoteStatus }: QuotationProps) {
  const [showCreator, setShowCreator] = useState(false);
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [validDays, setValidDays] = useState("14");
  const [discount, setDiscount] = useState("0");
  const [taxRate, setTaxRate] = useState("18"); // default GST rate in India

  // Dynamic line items list
  const [items, setItems] = useState<Omit<QuotationItem, "id">[]>([
    { description: "Cinematography & 4K Drone Coverage", quantity: 1, unitPrice: 80000 },
    { description: "Premium Candid Photography (2 Photographers)", quantity: 1, unitPrice: 50000 }
  ]);

  const [activeShareQuote, setActiveShareQuote] = useState<Quotation | null>(null);
  const [shareType, setShareType] = useState<"PDF" | "WhatsApp" | "Email" | null>(null);
  const [isSharedSuccessfully, setIsSharedSuccessfully] = useState(false);

  const addItemRow = () => {
    setItems([...items, { description: "", quantity: 1, unitPrice: 0 }]);
  };

  const removeItemRow = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const updateItemRow = (index: number, field: keyof Omit<QuotationItem, "id">, value: any) => {
    const updated = [...items];
    if (field === "quantity") {
      updated[index].quantity = parseInt(value) || 0;
    } else if (field === "unitPrice") {
      updated[index].unitPrice = parseFloat(value) || 0;
    } else {
      updated[index].description = value;
    }
    setItems(updated);
  };

  const handleCreateQuotation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName || items.length === 0) return;

    const validUntil = new Date();
    validUntil.setDate(validUntil.getDate() + parseInt(validDays));

    onAddQuotation({
      clientName,
      clientEmail,
      validUntil: validUntil.toISOString().split("T")[0],
      items: items.map((item, idx) => ({ ...item, id: `item-${idx}-${Date.now()}` })),
      discount: parseFloat(discount) || 0,
      taxRate: parseFloat(taxRate) || 0,
      status: "Sent"
    });

    // Reset Form
    setClientName("");
    setClientEmail("");
    setItems([
      { description: "Cinematography & 4K Drone Coverage", quantity: 1, unitPrice: 80000 },
      { description: "Premium Candid Photography", quantity: 1, unitPrice: 50000 }
    ]);
    setDiscount("0");
    setValidDays("14");
    setShowCreator(false);
  };

  // Helper calculation
  const calculateQuoteSummary = (qItems: QuotationItem[], qDiscount: number, qTaxRate: number) => {
    const subtotal = qItems.reduce((acc, it) => acc + (it.quantity * it.unitPrice), 0);
    const preTaxTotal = Math.max(0, subtotal - qDiscount);
    const taxAmount = preTaxTotal * (qTaxRate / 100);
    const grandTotal = preTaxTotal + taxAmount;
    return { subtotal, taxAmount, grandTotal };
  };

  return (
    <div id="quotation-module" className="space-y-6 text-slate-800 animate-fade-in">

      {/* Header controls - Bento Banner styled */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200 shadow-sm animate-fade-in">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 pb-0.5">
            Quotes & Proposals
          </h2>
          <p className="text-[11px] text-slate-500 max-w-lg font-medium leading-relaxed">
            Create custom photography proposals. Automatically calculates tax rates and discounts, and shares with your clients via PDF, WhatsApp, or Email.
          </p>
        </div>
        <button
          onClick={() => {
            setShowCreator(!showCreator);
            setIsSharedSuccessfully(false);
          }}
          className="px-4.5 py-2.5 bg-orange-600 hover:bg-orange-700 active:scale-95 transition-all text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-xs"
        >
          <Plus className="w-4 h-4" /> Create Quote
        </button>
      </div>

      {/* Dynamic interactive Quotation builder slide down */}
      {showCreator && (
        <form onSubmit={handleCreateQuotation} className="bg-white border border-slate-200 p-6 rounded-3xl space-y-6 shadow-md text-slate-800">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Custom pricing package editor</h3>
            <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-650 px-2.5 py-0.5 rounded-lg border border-slate-200/50">Item list</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-2xs font-bold text-slate-700 mb-1.5">Client Full Name *</label>
              <input
                type="text"
                required
                value={clientName}
                list="lead-hints"
                onChange={(e) => {
                  setClientName(e.target.value);
                  const paired = leads.find(l => l.clientName === e.target.value);
                  if (paired && paired.email) {
                    setClientEmail(paired.email);
                  }
                }}
                placeholder="Type name or select from leads..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
              <datalist id="lead-hints">
                {leads.map((l) => (
                  <option key={l.id} value={l.clientName} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-2xs font-bold text-slate-700 mb-1.5">Delivery Email</label>
              <input
                type="email"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                placeholder="e.g. contact@client.com"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-700 mb-1.5 uppercase tracking-tight">Validity Days</label>
                <input
                  type="number"
                  value={validDays}
                  onChange={(e) => setValidDays(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-center text-xs text-slate-905 font-bold"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-700 mb-1.5 uppercase tracking-tight">GST Rate %</label>
                <input
                  type="number"
                  value={taxRate}
                  onChange={(e) => setTaxRate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-center text-xs text-slate-900 font-bold"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-700 mb-1.5 uppercase tracking-tight">Discount (₹)</label>
                <input
                  type="number"
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-center text-xs text-slate-900 font-bold"
                />
              </div>
            </div>
          </div>

          {/* Line items dynamic builder */}
          <div className="space-y-4 pt-2">
            <div className="flex justify-between items-center text-xs font-bold text-slate-900 border-b border-slate-100 pb-2">
              <span>Prices & Package Items</span>
              <button
                type="button"
                onClick={addItemRow}
                className="text-orange-600 hover:text-orange-700 text-2xs font-bold flex items-center gap-1 cursor-pointer"
              >
                + Add line item
              </button>
            </div>

            <div className="space-y-3">
              {items.map((row, index) => (
                <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                  <div className="md:col-span-6">
                    <input
                      type="text"
                      required
                      value={row.description}
                      onChange={(e) => updateItemRow(index, "description", e.target.value)}
                      placeholder="e.g. Sangeet Candid photography & Videography deliverables..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <input
                      type="number"
                      min={1}
                      required
                      value={row.quantity}
                      onChange={(e) => updateItemRow(index, "quantity", e.target.value)}
                      placeholder="Qty"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-center text-xs text-slate-900 font-semibold"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <input
                      type="number"
                      required
                      value={row.unitPrice}
                      onChange={(e) => updateItemRow(index, "unitPrice", e.target.value)}
                      placeholder="Unit rate (INR)"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 font-bold"
                    />
                  </div>
                  <div className="md:col-span-1 text-center">
                    <button
                      type="button"
                      onClick={() => removeItemRow(index)}
                      className="text-slate-450 hover:text-red-650 p-2 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-5 flex flex-wrap gap-4 items-center justify-between">
            <p className="text-[10px] text-slate-400 font-medium leading-relaxed">
              Double-check the math before publishing. Tax is calculated on the subtotal minus any discounts.
            </p>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setShowCreator(false)}
                className="px-4 py-2 border border-slate-200 text-slate-650 hover:bg-slate-50 text-xs font-bold rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold uppercase tracking-wider rounded-xl cursor-pointer shadow-md"
              >
                ✓ Save Quote
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Published Quotations lists (Bento rows!) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {quotations.map((quote) => {
          const { subtotal, taxAmount, grandTotal } = calculateQuoteSummary(quote.items, quote.discount, quote.taxRate);
          return (
            <div key={quote.id} className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 hover:border-slate-350 hover:shadow-xs transition-all flex flex-col justify-between shadow-2xs">

              <div className="space-y-2">
                <div className="flex justify-between items-start border-b border-slate-100 pb-3">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 font-mono">Invoice Proposal</span>
                    <h4 className="text-sm font-extrabold text-slate-900 mt-1">{quote.clientName}</h4>
                  </div>
                  <div>
                    {quote.status === "Accepted" ? (
                      <span className="text-[10px] bg-emerald-50 text-emerald-600 border border-emerald-150 font-bold px-2.5 py-0.5 rounded-full">
                        Approved
                      </span>
                    ) : (
                      <span className="text-[10px] bg-orange-50 text-orange-600 border border-orange-150 font-bold px-2.5 py-0.5 rounded-full">
                        Sent
                      </span>
                    )}
                  </div>
                </div>

                {/* Items listings summary */}
                <div className="space-y-1.5 py-1">
                  {quote.items.map((line, lidx) => (
                    <div key={line.id || lidx} className="flex justify-between text-[10px] font-medium text-slate-500 gap-2">
                      <span className="truncate max-w-[200px]" title={line.description}>{line.description}</span>
                      <span className="font-mono font-semibold text-slate-700">₹{(line.unitPrice * line.quantity).toLocaleString("en-IN")}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Subtotals & Taxes breakdown index block */}
              <div className="bg-slate-50 p-4 border border-slate-100 rounded-2xl text-[10px] font-mono space-y-1.5">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal:</span>
                  <span>₹{subtotal.toLocaleString("en-IN")}</span>
                </div>
                {quote.discount > 0 && (
                  <div className="flex justify-between text-red-650">
                    <span>Discount:</span>
                    <span>-₹{quote.discount.toLocaleString("en-IN")}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-500">
                  <span>Taxes (approx {quote.taxRate}%):</span>
                  <span>₹{taxAmount.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-slate-900 border-t border-slate-200/50 pt-1.5 mt-1.5 text-xs font-black">
                  <span className="font-sans">Grand Total:</span>
                  <span>₹{grandTotal.toLocaleString("en-IN")}</span>
                </div>
              </div>

              {/* Actions dispatch triggers */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3 text-[10px]">
                <span className="text-slate-400 font-semibold font-mono">Expires: {quote.validUntil}</span>

                <div className="flex gap-1.5">
                  <button
                    onClick={() => {
                      setActiveShareQuote(quote);
                      setShareType("PDF");
                    }}
                    className="p-2 bg-slate-100 hover:bg-slate-900 hover:text-white text-slate-600 rounded-lg cursor-pointer transition-colors shadow-3xs"
                    title="Export PDF Layout"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      setActiveShareQuote(quote);
                      setShareType("WhatsApp");
                    }}
                    className="p-2 bg-slate-100 hover:bg-emerald-600 hover:text-white text-slate-600 rounded-lg cursor-pointer transition-colors shadow-3xs"
                    title="Share Proposal on WhatsApp link"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-emerald-600 hover:text-white" />
                  </button>
                  <button
                    onClick={() => {
                      setActiveShareQuote(quote);
                      setShareType("Email");
                    }}
                    className="p-2 bg-slate-100 hover:bg-orange-600 hover:text-white text-slate-600 rounded-lg cursor-pointer transition-colors shadow-3xs"
                    title="Send proposal via Email"
                  >
                    <Mail className="w-3.5 h-3.5 text-orange-600 hover:text-white" />
                  </button>

                  {/* Manual approve bypass shortcut */}
                  {quote.status !== "Accepted" && (
                    <button
                      onClick={() => onUpdateQuoteStatus(quote.id, "Accepted")}
                      className="p-2 bg-emerald-50 hover:bg-emerald-605 hover:text-white text-emerald-650 rounded-lg cursor-pointer font-bold transition-all border border-emerald-250 shadow-3xs"
                      title="Mark as Approved & close deal"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

            </div>
          );
        })}

        {quotations.length === 0 && (
          <div className="col-span-full border border-dashed border-slate-200 py-16 text-center text-xs text-slate-450 bg-slate-50 rounded-3xl">
            No quotes created yet. Click the buttons above to create your first pricing proposal.
          </div>
        )}
      </div>

      {/* Sharing Dialog Overlay simulation */}
      {activeShareQuote && shareType && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white border border-slate-200 max-w-md w-full rounded-3xl p-6.5 space-y-4 text-center shadow-2xl">
            {isSharedSuccessfully ? (
              <div className="py-8 space-y-3.5">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto text-lg font-bold">✓</div>
                <h3 className="text-base font-bold text-slate-900">Shared Successfully!</h3>
                <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
                  Your pricing proposal has been dispatched via {shareType} to {activeShareQuote.clientName}.
                </p>
                <div className="pt-4">
                  <button
                    onClick={() => {
                      setActiveShareQuote(null);
                      setShareType(null);
                      setIsSharedSuccessfully(false);
                    }}
                    className="px-6 py-2 bg-slate-950 text-white rounded-xl text-xs font-semibold hover:bg-slate-800"
                  >
                    Done & Close
                  </button>
                </div>
              </div>
            ) : (
              <>
                {shareType === "PDF" && (
                  <>
                    <FileText className="w-10 h-10 text-orange-600 mx-auto" />
                    <h3 className="text-lg font-bold text-slate-900 font-display">Export PDF Quote</h3>
                    <p className="text-slate-500 text-xs font-light">
                      A clean, professional PDF is ready. You can print it or share it with <span className="font-semibold text-slate-850 font-mono">{activeShareQuote.clientName}</span>.
                    </p>
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-left text-[10px] font-mono space-y-1">
                      <div className="font-bold">SNAPVEX STUDIO PROPOSAL</div>
                      <div>Client: {activeShareQuote.clientName}</div>
                      <div>Status: {activeShareQuote.status}</div>
                      <div className="border-t border-slate-200 pt-1.5 mt-1.5 text-orange-600 font-extrabold flex items-center gap-1">
                        ✓ PDF Built Successfully (2.4MB)
                      </div>
                    </div>
                  </>
                )}

                {shareType === "WhatsApp" && (
                  <>
                    <MessageCircle className="w-10 h-10 text-emerald-600 mx-auto" />
                    <h3 className="text-lg font-bold text-slate-900 font-display">Share on WhatsApp</h3>
                    <p className="text-slate-500 text-xs font-light text-center">
                      This will send a pre-filled package message to <span className="font-extrabold text-slate-800">{activeShareQuote.clientName}</span>.
                    </p>
                    <div className="p-3.5 bg-emerald-50/50 border border-emerald-150 text-emerald-800 rounded-2xl text-xs leading-normal italic text-left font-light">
                      "Hi, here is the proposal for your photography package. Grand total: ₹{activeShareQuote.items.reduce((acc, it) => acc + (it.unitPrice * it.quantity), 0).toLocaleString('en-IN')}. Please click here to view..."
                    </div>
                  </>
                )}

                {shareType === "Email" && (
                  <>
                    <Mail className="w-10 h-10 text-orange-600 mx-auto" />
                    <h3 className="text-lg font-bold text-slate-900 font-display">Send Quote via Email</h3>
                    <p className="text-slate-500 text-xs font-light">
                      We will email a beautiful, clean summary with prices and package breakdowns to <span className="font-bold text-slate-800">"{activeShareQuote.clientEmail || 'client@example.com'}"</span>.
                    </p>
                  </>
                )}

                <div className="flex gap-2.5 pt-2 border-t border-slate-100">
                  <button
                    onClick={() => {
                      setActiveShareQuote(null);
                      setShareType(null);
                      setIsSharedSuccessfully(false);
                    }}
                    className="flex-1 py-3 border border-slate-300 text-slate-800 hover:bg-slate-200 hover:text-slate-950 rounded-xl text-xs font-black shadow-3xs"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      setIsSharedSuccessfully(true);
                    }}
                    className="flex-1 py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl"
                  >
                    Proceed & Close
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
