import React, { useState } from "react";
import {
    Camera,
    MapPin,
    Calendar,
    UploadCloud,
    ChevronRight,
    CheckCircle2,
    Clock,
    AlertCircle,
    Menu,
    X,
    FileVideo,
    FileImage
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Event, MediaFile, Studio, Role, FolderType } from "../types";

interface PhotographerPortalProps {
    studio: Studio;
    events: Event[];
    mediaFiles: MediaFile[];
    onUploadFile: (eventId: string, folderType: FolderType, name: string, sizeMb: number) => void;
    onLogout: () => void;
}

export default function PhotographerPortal({
    studio,
    events,
    mediaFiles,
    onUploadFile,
    onLogout
}: PhotographerPortalProps) {
    const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
    const [activeUploadFolder, setActiveUploadFolder] = useState<FolderType>("RAW Photos");

    const photographerEvents = events.filter(e => e.studioId === studio.id);
    const selectedEvent = events.find(e => e.id === selectedEventId);

    // Stats for the selected event
    const eventPhotos = mediaFiles.filter(f => f.eventId === selectedEventId && f.folderType === "RAW Photos");
    const eventVideos = mediaFiles.filter(f => f.eventId === selectedEventId && f.folderType === "RAW Videos");

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-800 pb-20">

            {/* Mobile-Friendly Fixed Header */}
            <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 bg-orange-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-600/20">
                        <Camera className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-sm font-black text-slate-900 leading-none">Capture Hub</h1>
                        <p className="text-[10px] text-slate-500 font-bold mt-1 uppercase tracking-wider">Field Personnel Portal</p>
                    </div>
                </div>

                <button
                    onClick={onLogout}
                    className="p-2 bg-rose-50 text-rose-600 rounded-xl border border-rose-100 hover:bg-rose-100 transition-colors"
                >
                    <X className="w-5 h-5" />
                </button>
            </header>

            <main className="max-w-xl mx-auto p-6 space-y-8">

                {/* Welcome Section */}
                <section className="space-y-1">
                    <h2 className="text-2xl font-black text-slate-950 tracking-tight">Active Assignments</h2>
                    <p className="text-sm text-slate-500 font-medium">Select an event to start syncing media to {studio.activeStorageProvider}.</p>
                </section>

                {/* Event Selector List */}
                <div className="space-y-4">
                    <AnimatePresence mode="popLayout">
                        {photographerEvents.map((event) => (
                            <motion.div
                                layout
                                key={event.id}
                                onClick={() => setSelectedEventId(event.id === selectedEventId ? null : event.id)}
                                className={`p-1 rounded-[2.5rem] border-2 cursor-pointer transition-all ${selectedEventId === event.id
                                    ? "bg-orange-600 border-orange-500 shadow-2xl shadow-orange-200"
                                    : "bg-white border-slate-200 hover:border-orange-400"
                                    }`}
                            >
                                <div className="p-6 flex flex-col gap-5">
                                    <div className="flex justify-between items-start">
                                        <div className="space-y-3">
                                            <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${selectedEventId === event.id ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                                                }`}>
                                                <div className={`w-1.5 h-1.5 rounded-full ${event.status === 'Delivered' ? 'bg-emerald-400' : 'bg-orange-400 animate-pulse'}`} />
                                                {event.status}
                                            </div>
                                            <h3 className={`text-xl font-black tracking-tight ${selectedEventId === event.id ? "text-white" : "text-slate-950"}`}>
                                                {event.name}
                                            </h3>
                                        </div>
                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${selectedEventId === event.id ? "bg-white/10" : "bg-slate-50"
                                            }`}>
                                            <ChevronRight className={`w-6 h-6 transition-transform ${selectedEventId === event.id ? "rotate-90 text-white" : "text-slate-400"
                                                }`} />
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-6">
                                        <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                                            <MapPin className="w-4 h-4 text-orange-500" />
                                            <span className={selectedEventId === event.id ? "text-orange-100" : "text-slate-600"}>{event.location}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                                            <Calendar className="w-4 h-4 text-orange-500" />
                                            <span className={selectedEventId === event.id ? "text-orange-100" : "text-slate-600"}>{event.date}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Expanded Upload Interface */}
                                <AnimatePresence>
                                    {selectedEventId === event.id && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: "auto" }}
                                            exit={{ opacity: 0, height: 0 }}
                                            className="overflow-hidden bg-white rounded-b-[2.3rem] -m-1 mt-0 border-t border-orange-500"
                                        >
                                            <div className="p-8 space-y-8">

                                                {/* Status Stats */}
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 text-center space-y-1">
                                                        <span className="text-2xl font-black text-slate-950">{eventPhotos.length}</span>
                                                        <span className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">RAW Photos</span>
                                                    </div>
                                                    <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 text-center space-y-1">
                                                        <span className="text-2xl font-black text-slate-950">{eventVideos.length}</span>
                                                        <span className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">RAW Videos</span>
                                                    </div>
                                                </div>

                                                {/* Upload Options */}
                                                <div className="space-y-4">
                                                    <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest text-center">Cloud Sync Target</h4>
                                                    <div className="flex gap-2">
                                                        {[
                                                            { id: "RAW Photos", icon: FileImage, label: "Photos" },
                                                            { id: "RAW Videos", icon: FileVideo, label: "Videos" }
                                                        ].map(opt => (
                                                            <button
                                                                key={opt.id}
                                                                onClick={(e) => { e.stopPropagation(); setActiveUploadFolder(opt.id as any); }}
                                                                className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-[1.5rem] border-2 transition-all font-black text-xs uppercase tracking-wider ${activeUploadFolder === opt.id
                                                                    ? "bg-orange-600 border-orange-500 text-white shadow-lg shadow-orange-200"
                                                                    : "bg-white border-slate-100 text-slate-500 hover:border-orange-200"
                                                                    }`}
                                                            >
                                                                <opt.icon className="w-5 h-5" />
                                                                {opt.label}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>

                                                {/* One-Tap Upload Trigger */}
                                                <div className="relative group">
                                                    <input
                                                        type="file"
                                                        multiple
                                                        onChange={(e) => {
                                                            const files = e.target.files;
                                                            if (files && selectedEventId) {
                                                                Array.from(files).forEach((f: any) => {
                                                                    onUploadFile(selectedEventId, activeUploadFolder, f.name, parseFloat((f.size / (1024 * 1024)).toFixed(1)));
                                                                });
                                                                alert(`Synced ${files.length} assets to ${activeUploadFolder}`);
                                                            }
                                                        }}
                                                        className="absolute inset-0 opacity-0 cursor-pointer z-10"
                                                    />
                                                    <div className="w-full bg-orange-600 hover:bg-orange-700 text-white rounded-[2rem] p-8 flex flex-col items-center justify-center gap-3 transition-all group-active:scale-95 group-hover:shadow-xl group-hover:shadow-orange-200/50 cursor-pointer">
                                                        <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                                                            <UploadCloud className="w-8 h-8 text-white animate-bounce" />
                                                        </div>
                                                        <span className="text-lg font-black tracking-tight">Sync {activeUploadFolder}</span>
                                                        <span className="text-[10px] text-orange-100 font-bold uppercase tracking-[0.2em]">Live to {studio.activeStorageProvider}</span>
                                                    </div>
                                                </div>

                                                {/* Recent Upload List */}
                                                <div className="space-y-4 pt-4 border-t border-slate-100 font-medium">
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Recent Activity</span>
                                                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                                    </div>
                                                    <div className="space-y-2.5">
                                                        {mediaFiles.filter(f => f.eventId === event.id).slice(-3).reverse().map(file => (
                                                            <div key={file.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                                                                <div className="flex items-center gap-3 truncate">
                                                                    <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shrink-0 border border-slate-200/50">
                                                                        <Clock className="w-4 h-4 text-orange-500" />
                                                                    </div>
                                                                    <span className="text-xs font-bold text-slate-900 truncate">{file.name}</span>
                                                                </div>
                                                                <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-100">Verified</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>

            </main>

            {/* Bottom Floating Stats */}
            <div className="fixed bottom-6 left-6 right-6 bg-orange-600/95 backdrop-blur-xl border border-orange-500 rounded-[2rem] p-5 flex items-center justify-between text-white shadow-2xl shadow-orange-900/30">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center">
                        <Camera className="w-5 h-5 text-orange-600" />
                    </div>
                    <div>
                        <span className="block text-[10px] font-black text-orange-100 uppercase tracking-widest leading-none">Studio Pulse</span>
                        <span className="text-xs font-bold">{studio.name}</span>
                    </div>
                </div>
                <div className="text-right">
                    <span className="block text-[10px] font-black text-orange-200 uppercase tracking-widest leading-none">Usage Stats</span>
                    <span className="text-xs font-black">{studio.packageUsedGb.toFixed(1)} GB Sync'd</span>
                </div>
            </div>

        </div>
    );
}
