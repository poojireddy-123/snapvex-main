import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
    Search,
    Scan,
    Users,
    Trash2,
    Sparkles,
    Layers,
    CheckCircle,
    AlertCircle,
    ChevronRight,
    Filter,
    Image as ImageIcon,
    Flame
} from "lucide-react";
import { MediaFile, Studio, Role } from "../types";

interface AIWorkspaceProps {
    studio: Studio;
    mediaFiles: MediaFile[];
    onTriggerAIScan: () => void;
    isScanning: boolean;
    onBulkDeleteFiles: (fileIds: string[]) => void;
}

export default function AIWorkspace({
    studio,
    mediaFiles,
    onTriggerAIScan,
    isScanning,
    onBulkDeleteFiles
}: AIWorkspaceProps) {
    const [activeTab, setActiveTab] = useState<"Faces" | "SmartSearch" | "Duplicates" | "BestShots">("Faces");
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedFace, setSelectedFace] = useState<string | null>(null);

    // Mock face data
    const mockFaces = [
        { id: "face-1", name: "Bride", count: 242, thumbnail: "https://images.unsplash.com/photo-1519741497674-611481863552?w=100&h=100&fit=crop" },
        { id: "face-2", name: "Groom", count: 185, thumbnail: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=100&h=100&fit=crop" },
        { id: "face-3", name: "Father of Bride", count: 42, thumbnail: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop" },
        { id: "face-4", name: "Mother of Bride", count: 38, thumbnail: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop" },
        { id: "face-5", name: "Unidentified Guest", count: 12, thumbnail: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop" }
    ];

    // Mock Duplicate detections
    const mockDuplicates = [
        { id: "dup-1", name: "IMG_2024_001.JPG", matches: 2, totalSizeMb: 14.2 },
        { id: "dup-2", name: "仪式环节_RAW_90.NEF", matches: 3, totalSizeMb: 82.5 },
    ];

    // Best shots (AI picked)
    const bestShots = mediaFiles.slice(0, 8).map((f, i) => ({
        ...f,
        aiScore: (90 + Math.random() * 9).toFixed(1),
        tags: ["Emotion", "Clarity", "Composition"]
    }));

    const filteredByFace = selectedFace
        ? mediaFiles.slice(0, 12) // Simulated filter
        : mediaFiles.slice(0, 24);

    return (
        <div className="space-y-6 animate-fade-in text-slate-800">

            {/* AI Header & Scan Controls */}
            <div className="bg-orange-600 border border-orange-500 rounded-[2.5rem] p-8 text-white relative overflow-hidden shadow-2xl shadow-orange-500/10">
                <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 blur-[100px] -mr-48 -mt-48" />
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-orange-400/10 blur-[80px] -ml-32 -mb-32" />

                <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div className="space-y-2">
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 border border-white/30 rounded-full text-orange-100 text-[10px] font-black uppercase tracking-[0.2em]">
                            <Sparkles className="w-3 h-3 text-white" />
                            Neural Indexing V2.0 Active
                        </div>
                        <h1 className="text-3xl font-extrabold font-sans tracking-tight leading-tight">
                            AI Smart <span className="text-white">Workspace</span>
                        </h1>
                        <p className="text-orange-50 text-sm max-w-xl font-medium">
                            Run facial recognition, semantic search across {mediaFiles.length} assets, and optimize storage with intelligent duplicate cleanup.
                        </p>
                    </div>

                    <button
                        onClick={onTriggerAIScan}
                        disabled={isScanning}
                        className={`px-8 py-4 rounded-2xl flex items-center justify-center gap-3 transition-all font-black text-sm uppercase tracking-wider group relative ${isScanning
                            ? "bg-orange-700/50 text-orange-200 cursor-not-allowed"
                            : "bg-white text-orange-600 hover:scale-105 active:scale-95 shadow-xl shadow-orange-900/20"
                            }`}
                    >
                        {isScanning ? (
                            <>
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                <span>Scanning Assets...</span>
                            </>
                        ) : (
                            <>
                                <Scan className="w-5 h-5 group-hover:rotate-90 transition-transform duration-500" />
                                <span>Trigger AI Re-Scan</span>
                            </>
                        )}
                        {isScanning && (
                            <div className="absolute -bottom-10 left-0 w-full text-center text-[10px] text-white/70 font-mono animate-pulse">
                                Analyzing 427/2400 frames...
                            </div>
                        )}
                    </button>
                </div>
            </div>

            {/* Tabs Selection */}
            <div className="flex flex-wrap gap-2 p-1.5 bg-slate-100 border border-slate-200 rounded-2xl w-fit">
                {[
                    { id: "Faces", label: "Face Recognition", icon: Users },
                    { id: "SmartSearch", label: "Semantic Search", icon: Search },
                    { id: "Duplicates", label: "Storage Cleanup", icon: Trash2 },
                    { id: "BestShots", label: "Best Shot Picks", icon: Flame }
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`flex items-center gap-2.5 px-5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer ${activeTab === tab.id
                            ? "bg-white text-orange-600 shadow-sm ring-1 ring-slate-200/50"
                            : "text-slate-500 hover:text-slate-900 hover:bg-white/50"
                            }`}
                    >
                        <tab.icon className={`w-4 h-4 ${activeTab === tab.id ? "text-orange-600" : "text-slate-400"}`} />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Workspace Area */}
            <div className="min-h-[600px] transition-all">
                <AnimatePresence mode="wait">

                    {/* FACE RECOGNITION TAB */}
                    {activeTab === "Faces" && (
                        <motion.div
                            key="faces"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="space-y-8"
                        >
                            {/* Faces Carousel */}
                            <div className="space-y-4">
                                <div className="flex justify-between items-center px-1">
                                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">Identified Persons</h3>
                                    <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">5 Persons Detected</span>
                                </div>
                                <div className="flex gap-4 overflow-x-auto pb-4 pr-4 -mx-1 snap-x no-scrollbar">
                                    {mockFaces.map((face) => (
                                        <button
                                            key={face.id}
                                            onClick={() => setSelectedFace(selectedFace === face.id ? null : face.id)}
                                            className={`flex-shrink-0 w-36 h-48 rounded-[2rem] border-2 transition-all p-4 flex flex-col items-center justify-between snap-center cursor-pointer group ${selectedFace === face.id
                                                ? "bg-orange-600 border-orange-500 shadow-xl shadow-orange-200 text-white"
                                                : "bg-white border-slate-200 text-slate-900 hover:border-orange-400"
                                                }`}
                                        >
                                            <div className={`w-20 h-20 rounded-full overflow-hidden border-2 p-1 group-hover:scale-110 transition-transform ${selectedFace === face.id ? "border-white" : "border-slate-100"
                                                }`}>
                                                <img src={face.thumbnail} alt={face.name} className="w-full h-full object-cover rounded-full" />
                                            </div>
                                            <div className="text-center space-y-1">
                                                <span className="block text-xs font-black truncate w-28">{face.name}</span>
                                                <span className={`text-[10px] font-bold block ${selectedFace === face.id ? "text-orange-100" : "text-slate-400"}`}>
                                                    {face.count} Assets
                                                </span>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Photos Grid */}
                            <div className="space-y-4">
                                <div className="flex justify-between items-center px-1">
                                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">
                                        {selectedFace ? `Photos of ${mockFaces.find(f => f.id === selectedFace)?.name}` : "All Person-Centric Assets"}
                                    </h3>
                                </div>
                                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                                    {filteredByFace.map((file, i) => (
                                        <div key={file.id} className="aspect-square bg-slate-100 rounded-2xl overflow-hidden relative group cursor-pointer border border-slate-200">
                                            <img
                                                src={file.url}
                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                alt="Face scan result"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                                                <span className="text-[10px] text-white font-mono font-black uppercase tracking-widest truncate">{file.name}</span>
                                            </div>
                                            <div className="absolute top-2 right-2 flex gap-1">
                                                <div className="w-5 h-5 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/30">
                                                    <CheckCircle className="w-3 h-3 text-white" />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* DUPLICATE DETECTION TAB */}
                    {activeTab === "Duplicates" && (
                        <motion.div
                            key="duplicates"
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.98 }}
                            className="space-y-6"
                        >
                            <div className="bg-orange-50 border border-orange-100 p-6 rounded-[2.5rem] flex items-center gap-6 shadow-sm">
                                <div className="w-16 h-16 bg-orange-100 rounded-2xl flex items-center justify-center shrink-0">
                                    <Layers className="w-8 h-8 text-orange-600" />
                                </div>
                                <div className="space-y-1">
                                    <h4 className="text-base font-black text-slate-900">Storage Optimization Required</h4>
                                    <p className="text-xs text-slate-600 font-medium">
                                        We've detected <span className="font-bold text-orange-600">12 duplicate groups</span> consuming approximately <span className="font-bold text-orange-600">145.2 MB</span> of storage.
                                    </p>
                                </div>
                                <button className="ml-auto px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-black uppercase tracking-wider hover:scale-105 active:scale-95 transition-all shadow-lg cursor-pointer">
                                    Auto-Cleanup All
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {mockDuplicates.map((dup) => (
                                    <div key={dup.id} className="bg-white border border-slate-200 rounded-[2rem] p-6 space-y-4 hover:shadow-xl hover:shadow-slate-100 transition-all border-l-4 border-l-orange-500">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h5 className="text-sm font-black text-slate-900 truncate w-48">{dup.name}</h5>
                                                <p className="text-[10px] text-slate-400 font-mono mt-1 uppercase tracking-widest">{dup.matches} matching versions found</p>
                                            </div>
                                            <span className="text-[10px] font-black bg-slate-100 text-slate-600 px-2.5 py-1 rounded-lg border border-slate-200">
                                                {dup.totalSizeMb} MB
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-2 overflow-x-auto pb-1">
                                            {[1, 2, 3].slice(0, dup.matches).map((_, i) => (
                                                <div key={i} className="w-20 h-20 bg-slate-50 border border-slate-100 rounded-xl flex-shrink-0 relative overflow-hidden group">
                                                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                        <Trash2 className="w-5 h-5 text-white" />
                                                    </div>
                                                    <div className="w-full h-full bg-orange-50 flex items-center justify-center">
                                                        <ImageIcon className="w-6 h-6 text-orange-200" />
                                                    </div>
                                                    <div className="absolute bottom-1 right-1 text-[10px] bg-white px-1 rounded text-slate-500 font-mono border border-slate-100">V{i + 1}</div>
                                                </div>
                                            ))}
                                        </div>

                                        <div className="flex gap-2">
                                            <button className="flex-1 py-2 text-[10px] font-black uppercase text-slate-400 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">Keep Original</button>
                                            <button className="flex-1 py-2 text-[10px] font-black uppercase text-red-600 border border-red-100 bg-red-50/30 rounded-xl hover:bg-red-50 transition-colors">Purge Extra</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {/* BEST SHOT PICKER */}
                    {activeTab === "BestShots" && (
                        <motion.div
                            key="bestshots"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-6"
                        >
                            <div className="flex justify-between items-center px-1">
                                <div className="space-y-1">
                                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">AI Portfolio Picks</h3>
                                    <p className="text-[10px] text-slate-500 font-bold">Media curated based on lighting, focal accuracy, and human emotion.</p>
                                </div>
                                <button className="px-4 py-2 bg-orange-50 text-orange-600 border border-orange-100 rounded-xl text-xs font-black uppercase flex items-center gap-2 hover:bg-orange-100 transition-colors">
                                    <Flame className="w-4 h-4" /> Move all to Gallery
                                </button>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                                {bestShots.map((file, i) => (
                                    <div key={file.id} className="group space-y-3">
                                        <div className="aspect-[4/5] bg-slate-100 rounded-[2rem] overflow-hidden relative border border-slate-200 shadow-sm transition-all group-hover:shadow-2xl group-hover:-translate-y-2 group-hover:shadow-orange-500/20">
                                            <img src={file.url} className="w-full h-full object-cover" alt="Best shot selection" />
                                            <div className="absolute top-4 right-4 bg-white/90 backdrop-blur shadow-sm px-3 py-1.5 rounded-full flex items-center gap-1.5 border border-slate-200/50">
                                                <Sparkles className="w-3.5 h-3.5 text-orange-500 fill-orange-500" />
                                                <span className="text-xs font-black text-slate-950">{file.aiScore}%</span>
                                            </div>
                                        </div>
                                        <div className="px-1 space-y-2">
                                            <span className="text-2xs font-extrabold text-slate-900 block truncate">{file.name}</span>
                                            <div className="flex flex-wrap gap-1">
                                                {file.tags.map(tag => (
                                                    <span key={tag} className="text-[10px] font-black text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-lg">{tag}</span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {/* SMART SEARCH TAB */}
                    {activeTab === "SmartSearch" && (
                        <motion.div
                            key="search"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="space-y-8"
                        >
                            {/* Search Bar Area */}
                            <div className="relative max-w-2xl mx-auto pt-8">
                                <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none">
                                    <Search className="w-6 h-6 text-slate-400" />
                                </div>
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="e.g. 'Golden hour portraits of the bride' or 'Smiling guests'..."
                                    className="w-full bg-white border-2 border-slate-200 focus:border-orange-500 rounded-[2.5rem] py-6 pl-16 pr-24 text-base font-bold text-slate-950 shadow-xl focus:ring-4 focus:ring-orange-100 transition-all placeholder:text-slate-400 placeholder:font-medium"
                                />
                                <button className="absolute right-3 top-3 bottom-3 px-8 bg-orange-600 text-white rounded-[2rem] text-xs font-black uppercase tracking-widest hover:bg-orange-700 transition-colors cursor-pointer shadow-lg shadow-orange-500/30">
                                    Search
                                </button>
                            </div>

                            {/* Suggestions */}
                            <div className="flex flex-wrap items-center justify-center gap-3">
                                <span className="text-2xs font-black text-slate-400 uppercase tracking-wide mr-2">Try Searching:</span>
                                {["Candid Moments", "Outdoor Ceremony", "Black & White", "Macro Jewelry", "Laughing"].map(suggest => (
                                    <button
                                        key={suggest}
                                        onClick={() => setSearchQuery(suggest)}
                                        className="px-4 py-2 bg-slate-100 border border-slate-200 rounded-full text-2xs font-bold text-slate-600 hover:bg-white hover:border-orange-300 hover:text-orange-600 transition-all cursor-pointer"
                                    >
                                        {suggest}
                                    </button>
                                ))}
                            </div>

                            {/* Search Results Visualizer */}
                            <div className="border border-dashed border-slate-200 rounded-[3rem] py-24 flex flex-col items-center justify-center space-y-4 text-center">
                                <div className="w-20 h-20 bg-slate-50 border border-slate-100 rounded-3xl flex items-center justify-center animate-pulse">
                                    <ImageIcon className="w-10 h-10 text-slate-300" />
                                </div>
                                <div className="space-y-1">
                                    <h4 className="text-sm font-black text-slate-900">Semantic Media Engine Ready</h4>
                                    <p className="text-xs text-slate-400 font-medium max-w-xs leading-relaxed">
                                        Enter a description above to search for photographs based on visual content through neural vector mappings.
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                    )}

                </AnimatePresence>
            </div>

        </div>
    );
}
