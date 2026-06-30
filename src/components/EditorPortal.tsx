import React, { useState } from "react";
import {
    Scissors,
    Download,
    Upload,
    CheckCircle,
    Clock,
    HardDrive,
    FileImage,
    Layers,
    ChevronRight,
    ExternalLink,
    Zap
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Event, MediaFile, Studio, Role, FolderType } from "../types";

interface EditorPortalProps {
    studio: Studio;
    events: Event[];
    mediaFiles: MediaFile[];
    onUploadFile: (eventId: string, folderType: FolderType, name: string, sizeMb: number) => void;
    onUpdateEventStatus: (eventId: string, status: Event["status"]) => void;
    onLogout: () => void;
}

export default function EditorPortal({
    studio,
    events,
    mediaFiles,
    onUploadFile,
    onUpdateEventStatus,
    onLogout
}: EditorPortalProps) {
    const [selectedEventId, setSelectedEventId] = useState<string | null>(events[0]?.id || null);

    const editorEvents = events.filter(e => e.studioId === studio.id);
    const selectedEvent = events.find(e => e.id === selectedEventId);

    // Filter files for the selected event
    const rawPhotos = mediaFiles.filter(f => f.eventId === selectedEventId && f.folderType === "RAW Photos");
    const rawVideos = mediaFiles.filter(f => f.eventId === selectedEventId && f.folderType === "RAW Videos");
    const editedFiles = mediaFiles.filter(f => f.eventId === selectedEventId && (f.folderType === "Edited Photos" || f.folderType === "Edited Videos"));

    return (
        <div className="min-h-screen bg-slate-50 text-slate-800 font-sans pb-20">

            {/* Header */}
            <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 px-8 py-5 flex items-center justify-between sticky top-0 z-50">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-orange-600 rounded-2xl flex items-center justify-center shadow-lg shadow-orange-600/20">
                        <Scissors className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-base font-black tracking-tight leading-none text-slate-900">Editor Hub</h1>
                        <span className="text-[10px] font-black text-orange-600 uppercase tracking-widest mt-1.5 block">Post Production Pipeline</span>
                    </div>
                </div>

                <button
                    onClick={onLogout}
                    className="px-4 py-2 bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 border border-slate-200 rounded-xl text-xs font-black uppercase transition-all"
                >
                    Close Session
                </button>
            </header>

            <div className="max-w-7xl mx-auto p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">

                {/* Left Column: Event Queue */}
                <aside className="lg:col-span-4 space-y-6">
                    <div className="flex items-center justify-between px-2">
                        <h2 className="text-xs font-black text-slate-500 uppercase tracking-widest">Editing Queue</h2>
                        <span className="text-[10px] font-bold bg-orange-600 text-white px-2 py-0.5 rounded-full">{editorEvents.length} Tasks</span>
                    </div>

                    <div className="space-y-3">
                        {editorEvents.map(event => (
                            <button
                                key={event.id}
                                onClick={() => setSelectedEventId(event.id)}
                                className={`w-full text-left p-5 rounded-[2rem] border-2 transition-all group ${selectedEventId === event.id
                                    ? "bg-orange-600 border-orange-500 shadow-xl shadow-orange-500/10"
                                    : "bg-white border-slate-200 hover:border-orange-200"
                                    }`}
                            >
                                <div className="flex justify-between items-start mb-3">
                                    <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md ${selectedEventId === event.id ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                                        }`}>
                                        {event.status}
                                    </span>
                                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors ${selectedEventId === event.id ? "bg-white/10" : "bg-slate-50"
                                        }`}>
                                        <ChevronRight className="w-4 h-4" />
                                    </div>
                                </div>
                                <h3 className="text-base font-black truncate">{event.name}</h3>
                                <div className="flex items-center gap-3 mt-3">
                                    <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400">
                                        <Layers className="w-3 h-3" /> {mediaFiles.filter(f => f.eventId === event.id).length} Files
                                    </div>
                                    <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400">
                                        <Clock className="w-3 h-3" /> {event.date}
                                    </div>
                                </div>
                            </button>
                        ))}
                    </div>
                </aside>

                {/* Right Column: Editing Workspace */}
                <main className="lg:col-span-8 space-y-8">
                    {selectedEvent ? (
                        <motion.div
                            key={selectedEvent.id}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="space-y-8"
                        >
                            {/* Event Workspace Header */}
                            <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-sm">
                                <div>
                                    <h2 className="text-2xl font-black tracking-tight mb-2 text-slate-900">{selectedEvent.name}</h2>
                                    <p className="text-sm font-medium text-slate-500">
                                        Target Cloud Repository: <span className="text-orange-600 font-bold">{studio.activeStorageProvider}</span>
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => onUpdateEventStatus(selectedEvent.id, "Editing")}
                                        className="px-5 py-2.5 bg-orange-50 text-orange-600 border border-orange-100 rounded-xl text-xs font-black uppercase tracking-wider hover:bg-orange-100 transition-all"
                                    >
                                        Set as Editing
                                    </button>
                                    <button
                                        onClick={() => onUpdateEventStatus(selectedEvent.id, "Delivered")}
                                        className="px-5 py-2.5 bg-orange-600 text-white rounded-xl text-xs font-black uppercase tracking-wider hover:bg-orange-700 transition-all shadow-lg shadow-orange-200"
                                    >
                                        Mark Ready
                                    </button>
                                </div>
                            </div>

                            {/* Action Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                                {/* Download RAWs Section */}
                                <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 space-y-6 shadow-sm">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-sm font-black uppercase tracking-widest text-slate-400">Step 1: Ingest RAWs</h3>
                                        <Download className="w-5 h-5 text-orange-600" />
                                    </div>
                                    <p className="text-xs text-slate-500 font-medium leading-relaxed">
                                        Download identified RAW photographic sequences and video assets directly from the studio's cloud bridge.
                                    </p>

                                    <div className="space-y-3">
                                        <button className="w-full flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-2xl hover:border-orange-500 transition-all group">
                                            <div className="flex items-center gap-3">
                                                <FileImage className="w-5 h-5 text-orange-500" />
                                                <span className="text-xs font-bold text-slate-900">Download Photo Batch ({rawPhotos.length})</span>
                                            </div>
                                            <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-orange-600" />
                                        </button>
                                        <button className="w-full flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-2xl hover:border-orange-500 transition-all group">
                                            <div className="flex items-center gap-3">
                                                <Zap className="w-5 h-5 text-orange-400" />
                                                <span className="text-xs font-bold text-slate-900">Download Video Batch ({rawVideos.length})</span>
                                            </div>
                                            <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-orange-600" />
                                        </button>
                                    </div>
                                </div>

                                {/* Upload Edited Section */}
                                <div className="bg-white text-slate-950 rounded-[2.5rem] p-8 space-y-6 shadow-2xl shadow-orange-500/10 border border-orange-100">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-sm font-black uppercase tracking-widest text-slate-400">Step 2: Sync Edits</h3>
                                        <Upload className="w-5 h-5 text-orange-600" />
                                    </div>
                                    <p className="text-xs text-slate-650 font-medium leading-relaxed">
                                        Completed post-production assets must be uploaded here. They will be auto-migrated to the <strong>Edited</strong> directory.
                                    </p>

                                    <div className="relative group">
                                        <input
                                            type="file"
                                            multiple
                                            onChange={(e) => {
                                                const files = e.target.files;
                                                if (files && selectedEventId) {
                                                    Array.from(files).forEach((f: any) => {
                                                        onUploadFile(selectedEventId, "Edited Photos", f.name, 5.2);
                                                    });
                                                    alert(`Synced ${files.length} edited assets.`);
                                                }
                                            }}
                                            className="absolute inset-0 opacity-0 cursor-pointer z-10"
                                        />
                                        <div className="w-full border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center space-y-2 group-hover:border-orange-500 group-hover:bg-orange-50/50 transition-all">
                                            <Upload className="w-8 h-8 text-orange-600 mx-auto" />
                                            <span className="block text-xs font-black">Upload Processed Work</span>
                                            <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider leading-none">Auto-mapped to Cloud</span>
                                        </div>
                                    </div>
                                </div>

                            </div>

                            {/* Editing History / Proofs list */}
                            <div className="space-y-4">
                                <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest px-1">Processed Assets in this event ({editedFiles.length})</h3>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    {editedFiles.length === 0 ? (
                                        <div className="col-span-full py-12 border border-dashed border-slate-800 rounded-[2rem] text-center text-xs text-slate-600">
                                            No edited files detected for this event yet.
                                        </div>
                                    ) : (
                                        editedFiles.map(file => (
                                            <div key={file.id} className="bg-white border border-slate-200 rounded-2xl p-3 flex flex-col gap-3 group relative shadow-sm">
                                                <div className="aspect-square bg-slate-50 rounded-xl overflow-hidden mb-1 flex items-center justify-center border border-slate-100">
                                                    <FileImage className="w-8 h-8 text-slate-300" />
                                                </div>
                                                <div className="space-y-1">
                                                    <span className="text-[10px] font-black truncate block text-slate-900">{file.name}</span>
                                                    <span className="text-[9px] font-bold text-slate-500 flex items-center gap-1">
                                                        <CheckCircle className="w-3 h-3 text-emerald-500" /> Synced to {studio.activeStorageProvider}
                                                    </span>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>

                        </motion.div>
                    ) : (
                        <div className="h-[500px] flex flex-col items-center justify-center text-center space-y-4 text-slate-600">
                            <HardDrive className="w-16 h-16 opacity-20" />
                            <div>
                                <h3 className="text-base font-black text-slate-400">Workspace Inactive</h3>
                                <p className="text-xs font-medium">Select a studio event to begin post-production asset syncing.</p>
                            </div>
                        </div>
                    )}
                </main>

            </div>

        </div>
    );
}
