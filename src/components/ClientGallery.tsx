import React, { useState } from "react";
import { MediaFile, Event } from "../types";
import { Heart, Download, Send, ThumbsUp, MessageSquare, ShieldAlert, Sparkles, ChevronRight } from "lucide-react";
import { motion } from "motion/react";

interface ClientGalleryProps {
  event: Event | null;
  mediaFiles: MediaFile[];
  onToggleFavorite: (fileId: string) => void;
  onApproveAlbum: (eventId: string, isApproved: boolean, notes: string) => void;
}

export default function ClientGallery({ event, mediaFiles, onToggleFavorite, onApproveAlbum }: ClientGalleryProps) {
  const [feedback, setFeedback] = useState("");
  const [justSubmitted, setJustSubmitted] = useState(false);
  const [filterMode, setFilterMode] = useState<"all" | "favorites">("all");

  // Filter down to active event files inside "Edited Photos" or "Album Design" folders
  const currentEventFiles = event
    ? mediaFiles.filter((f) => f.eventId === event.id && (f.folderType === "Edited Photos" || f.folderType === "Album Design"))
    : [];

  const favoritesCount = currentEventFiles.filter((f) => f.isFavorite).length;

  const shownFiles = currentEventFiles.filter((f) => {
    if (filterMode === "favorites") return f.isFavorite;
    return true;
  });

  const handleApproveSubmit = (e: React.FormEvent, isApproved: boolean) => {
    e.preventDefault();
    if (!event) return;
    onApproveAlbum(event.id, isApproved, feedback);
    setJustSubmitted(true);
    setTimeout(() => {
      setJustSubmitted(false);
      setFeedback("");
    }, 4500);
  };

  return (
    <div id="client-gallery-portal" className="space-y-8 text-slate-800">

      {/* Top Welcome Card (Bento Header) */}
      {event ? (
        <div className="bg-white border border-slate-200 p-6 rounded-3xl md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-sm">
          <div className="space-y-2">
            <span className="text-3xs font-mono font-bold uppercase tracking-widest bg-orange-50 text-orange-600 px-3 py-1 rounded-full">
              Client Gallery View
            </span>
            <h1 className="text-xl md:text-2xl font-extrabold text-slate-900 font-display">{event.name}</h1>
            <p className="text-xs text-slate-750 font-bold">
              Shot on location at <span className="text-slate-900 font-extrabold">{event.location}</span>. Thank you for choosing SnapveX Studios!
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setFilterMode("all")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all select-none cursor-pointer ${filterMode === "all" ? "bg-slate-950 text-white shadow-xs" : "bg-slate-200 hover:bg-slate-300 text-slate-800 hover:text-slate-950 font-extrabold"
                }`}
            >
              All Photos
            </button>
            <button
              onClick={() => setFilterMode("favorites")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all select-none cursor-pointer flex items-center gap-1.5 ${filterMode === "favorites" ? "bg-orange-600 text-white font-black shadow-xs" : "bg-slate-200 hover:bg-slate-300 text-slate-800 hover:text-slate-950 font-extrabold"
                }`}
            >
              <Heart className="w-3.5 h-3.5 fill-current" /> Album Selection ({favoritesCount})
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 text-slate-500 rounded-3xl p-8 py-16 text-center shadow-sm">
          <ShieldAlert className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="font-extrabold text-slate-950 text-base">Select a Shoot Event</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto leading-relaxed font-light">
            Configure or open a secure Client Link from your studio dashboard.
          </p>
        </div>
      )}

      {/* Media view grid */}
      {event && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Photos list - 2/3 wide */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold tracking-tight text-slate-800 uppercase">Edited Photos Delivered ({shownFiles.length})</h3>
              <p className="text-3xs text-slate-400 font-mono">Click the heart on photos you want to select for your final printed album.</p>
            </div>

            {shownFiles.length === 0 ? (
              <div className="border border-dashed border-slate-200 py-16 text-center text-xs text-slate-450 bg-slate-50 rounded-2xl">
                {filterMode === "favorites"
                  ? "You haven't favorited any photos yet. Click the heart icon on any photo to add it to your selection!"
                  : "No high-resolution edited files published by the studio yet. They will appear here once they are ready."
                }
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {shownFiles.map((file) => (
                  <div key={file.id} className="bg-white border border-slate-200 rounded-3xl overflow-hidden group hover:border-slate-300 transition-all flex flex-col justify-between shadow-2xs">
                    <div className="aspect-square bg-slate-100 relative overflow-hidden">
                      <img
                        src={file.url}
                        alt={file.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-102"
                      />

                      {/* Favorite trigger on thumbnail */}
                      <button
                        onClick={() => onToggleFavorite(file.id)}
                        className="absolute top-3.5 right-3.5 p-2 rounded-full backdrop-blur-md transition-all active:scale-95 cursor-pointer bg-white/70 hover:bg-white text-slate-800 shadow-2xs"
                        title={file.isFavorite ? "Remove favorite shortcut" : "Mark favorite"}
                      >
                        <Heart className={`w-4 h-4 ${file.isFavorite ? "fill-orange-600 text-orange-600" : "text-slate-600"}`} />
                      </button>

                      {/* Folder identification label */}
                      <span className="absolute bottom-3 left-3 bg-slate-900/70 text-slate-100 text-3xs font-medium px-2 py-0.5 rounded font-mono">
                        {file.folderType}
                      </span>
                    </div>

                    <div className="p-4 flex justify-between items-center bg-white border-t border-slate-100 gap-3">
                      <div className="truncate">
                        <span className="text-xs font-bold text-slate-900 block truncate" title={file.name}>{file.name}</span>
                        <span className="text-3xs text-slate-400 block font-mono">{(file.sizeMb).toFixed(1)} MB</span>
                      </div>
                      <a
                        href={file.url}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 border border-slate-200 hover:border-slate-350 text-slate-650 hover:text-slate-850 rounded-lg bg-slate-50 transition-colors"
                        title="Download raw copy"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Album submission column - 1/3 wide */}
          <div className="space-y-6">

            {/* Interactive layout checker (Bento Form!) */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-sm">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5 pb-2.5 border-b border-slate-100">
                <Sparkles className="w-4.5 h-4.5 text-orange-600" /> Album Approval & Feedback
              </h3>

              {justSubmitted ? (
                <div className="p-5 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-2xl text-center space-y-2 animate-fade-in py-10 shadow-3xs">
                  <ThumbsUp className="w-9 h-9 mx-auto text-emerald-600" />
                  <h4 className="font-bold text-slate-950 text-sm">Response Sent Successfully</h4>
                  <p className="text-3xs text-slate-500 leading-normal font-light">
                    Your feedback and selections have been saved. Our design team has been notified of your updates.
                  </p>
                </div>
              ) : (
                <form className="space-y-4">
                  <p className="text-3xs text-slate-450 leading-relaxed font-light">
                    Review published album layouts in the folder browser. Type any design instructions or corrections below.
                  </p>

                  <div className="space-y-2">
                    <label className="block text-3xs font-mono font-extrabold text-slate-550 uppercase tracking-wider">Design Changes & Touch-ups</label>
                    <textarea
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      rows={4}
                      placeholder="e.g. Please swap photo Priya-Vineyard-03 on page 4 with Vineyard-01..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-orange-500 resize-none leading-relaxed"
                    />
                  </div>

                  {/* Submit buttons */}
                  <div className="flex gap-2.5">
                    <button
                      type="button"
                      onClick={(e) => handleApproveSubmit(e, false)}
                      className="flex-1 py-3 border border-slate-200 hover:bg-slate-50 font-bold text-3xs text-slate-650 rounded-xl cursor-pointer active:scale-95 transition-all flex items-center justify-center gap-1.5 shadow-2xs"
                    >
                      <MessageSquare className="w-3.5 h-3.5" /> Request Changes
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleApproveSubmit(e, true)}
                      className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 font-bold text-3xs text-white rounded-xl cursor-pointer active:scale-95 transition-all shadow-sm"
                    >
                      ✓ Approve Album
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Print selection checklist */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-3.5 font-mono text-slate-100 shadow-xl shadow-orange-500/10">
              <span className="text-3xs text-slate-400 font-bold block uppercase border-b border-slate-800 pb-2">Your Favorites Shortlist</span>
              <div className="flex justify-between text-2xs text-slate-300">
                <span>Selected:</span>
                <span className="text-white font-extrabold">{favoritesCount} images</span>
              </div>
              <p className="text-3xs text-slate-400 italic max-w-xs leading-normal mt-2.5 font-sans">
                These photos will be marked as your favorites so our team knows which ones to print and include in your final album.
              </p>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
