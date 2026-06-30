import React, { useState } from "react";
import { MediaFile } from "../types";
import { Sparkles, Search, SlidersHorizontal, UserCheck, AlertTriangle, Copy, ThumbsUp, Layers, CheckCircle } from "lucide-react";

interface AICenterProps {
  mediaFiles: MediaFile[];
  onTriggerAIScan: () => void;
  isScanning: boolean;
}

export default function AICenter({ mediaFiles, onTriggerAIScan, isScanning }: AICenterProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTag, setSelectedTag] = useState("all");
  const [selectedCluster, setSelectedCluster] = useState("all");
  const [showBlurryOnly, setShowBlurryOnly] = useState(false);

  // Extract all unique tags
  const allTags = Array.from(
    new Set(mediaFiles.flatMap(f => f.aiTags || []))
  );

  // Extract face clusters
  const faceClusters = Array.from(
    new Set(mediaFiles.map(f => f.faceClustered).filter(Boolean))
  ) as string[];

  // Filter logic
  const filteredFiles = mediaFiles.filter((file) => {
    // Search match
    const matchesSearch = file.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (file.aiTags && file.aiTags.some(t => t.toLowerCase().includes(searchTerm.toLowerCase())));

    // Tag match
    const matchesTag = selectedTag === "all" || (file.aiTags && file.aiTags.includes(selectedTag));

    // Cluster match
    const matchesCluster = selectedCluster === "all" || file.faceClustered === selectedCluster;

    // Blurry match
    const matchesBlurry = !showBlurryOnly || file.isBlurry;

    return matchesSearch && matchesTag && matchesCluster && matchesBlurry;
  });

  // Out of focus count
  const blurryCount = mediaFiles.filter(f => f.isBlurry).length;

  // Duplicates clustering
  const duplicateFiles = mediaFiles.filter(f => f.duplicateGroup !== undefined);

  return (
    <div id="ai-center-module" className="space-y-6 text-slate-800 animate-fade-in">

      {/* Banner AI Action Card */}
      <div className="bg-white border border-slate-200 p-6 rounded-3xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-sm relative overflow-hidden">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="p-1 px-1.5 text-[9px] font-mono font-extrabold bg-orange-600 text-white rounded uppercase tracking-wider">Smart Organizer</span>
            <span className="text-xs text-orange-600 font-bold flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> Smart Photo Assistant
            </span>
          </div>
          <h2 className="text-base font-extrabold text-slate-900 font-display">Smart Photo Sorter</h2>
          <p className="text-xs text-slate-500 max-w-xl font-light leading-relaxed">
            Identify the best candid shots, spot out-of-focus pictures, find nearly identical sequences, and group photos containing the same persons or faces automatically.
          </p>
        </div>

        <button
          onClick={onTriggerAIScan}
          className="px-5 py-3 rounded-xl font-bold text-xs uppercase tracking-wider bg-orange-600 hover:bg-orange-700 text-white cursor-pointer select-none active:scale-95 transition-all flex items-center gap-2 shadow-sm"
        >
          {isScanning ? (
            <>
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Scanning Drive...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-orange-200" /> Sort My Drive Photos
            </>
          )}
        </button>
      </div>

      {isScanning && (
        <div className="bg-orange-50 border border-orange-100 text-orange-700 p-4 rounded-2xl text-xs flex items-center gap-3 animate-pulse shadow-3xs">
          <Sparkles className="w-4 h-4 text-orange-600" />
          <div className="flex-1">
            <span className="font-extrabold text-slate-900">AI Sorting Active:</span> Checking your folders for blurry photos and grouping similar faces...
          </div>
        </div>
      )}

      {/* Stats indicators summaries (Bento stats!) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4.5">
        <div className="bg-white border border-slate-200 rounded-3xl p-5 flex items-center gap-4 shadow-sm">
          <div className="p-3.5 bg-red-50 text-red-600 rounded-2xl">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-extrabold block uppercase tracking-wider font-mono">Out-of-Focus Photos</span>
            <span className="text-lg font-black text-slate-900 leading-none block mt-1">{blurryCount} photos</span>
            <span className="text-[10px] text-slate-405 block font-mono mt-0.5">Low focus warning</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-5 flex items-center gap-4 shadow-sm">
          <div className="p-3.5 bg-amber-50 text-amber-600 rounded-2xl">
            <Copy className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-extrabold block uppercase tracking-wider font-mono">Nearly Identical Shots</span>
            <span className="text-lg font-black text-slate-900 leading-none block mt-1">
              {Array.from(new Set(duplicateFiles.map(f => f.duplicateGroup))).length} groups
            </span>
            <span className="text-[10px] text-slate-405 block font-mono mt-0.5">Repeated burst photos</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-5 flex items-center gap-4 shadow-sm">
          <div className="p-3.5 bg-orange-50 text-orange-600 rounded-2xl">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-extrabold block uppercase tracking-wider font-mono">Matched Faces</span>
            <span className="text-lg font-black text-slate-900 leading-none block mt-1">{faceClusters.length} persons</span>
            <span className="text-[10px] text-slate-405 block font-mono mt-0.5">Photos sorted by faces</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-5 flex items-center gap-4 shadow-sm">
          <div className="p-3.5 bg-emerald-50 text-emerald-600 rounded-2xl">
            <ThumbsUp className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-extrabold block uppercase tracking-wider font-mono">Best Candid Shots</span>
            <span className="text-lg font-black text-slate-900 leading-none block mt-1 text-emerald-600">
              {mediaFiles.filter(f => f.score && f.score >= 0.95).length} items
            </span>
            <span className="text-[10px] text-slate-405 block font-mono mt-0.5">Top aesthetic score</span>
          </div>
        </div>
      </div>

      {/* Filtering control row */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between shadow-sm">
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search tags, e.g. Couple, Portrait..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-orange-500 placeholder:text-slate-400"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Tag filter selector */}
          <select
            value={selectedTag}
            onChange={(e) => setSelectedTag(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl text-xs py-2.5 px-3.5 text-slate-800 focus:outline-none focus:ring-1 focus:ring-orange-500 cursor-pointer font-semibold"
          >
            <option value="all">All Tags</option>
            {allTags.map(tag => (
              <option key={tag} value={tag}>#{tag}</option>
            ))}
          </select>

          {/* Face filters */}
          <select
            value={selectedCluster}
            onChange={(e) => setSelectedCluster(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl text-xs py-2.5 px-3.5 text-slate-800 focus:outline-none focus:ring-1 focus:ring-orange-500 cursor-pointer font-semibold"
          >
            <option value="all">All Faces/People</option>
            {faceClusters.map(face => (
              <option key={face} value={face}>Face ID: {face}</option>
            ))}
          </select>

          {/* Toggle blurry files */}
          <label className="flex items-center gap-2 bg-slate-50 border border-slate-200 py-2 px-3.5 rounded-xl text-xs text-slate-700 font-bold cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showBlurryOnly}
              onChange={() => setShowBlurryOnly(!showBlurryOnly)}
              className="rounded accent-orange-600"
            />
            Show Out-of-Focus Only
          </label>
        </div>
      </div>

      {/* Main filter response grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {filteredFiles.map((file) => (
          <div key={file.id} className="bg-white border border-slate-200 rounded-3xl overflow-hidden group hover:border-slate-350 hover:shadow-xs transition-all flex flex-col justify-between shadow-2xs">

            {/* Image Preview thumbnail with tags */}
            <div className="relative aspect-video bg-slate-100 overflow-hidden">
              <img
                src={file.url}
                alt={file.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 duration-300 transition-transform"
              />

              {/* Highlight scores or Warnings overlays */}
              {file.isBlurry && (
                <div className="absolute top-2.5 left-2.5 bg-orange-600 text-white font-mono font-bold text-[9px] px-2 py-0.5 rounded flex items-center gap-1 shadow-sm">
                  <AlertTriangle className="w-3 h-3" /> Out of Focus? ({file.score})
                </div>
              )}

              {file.duplicateGroup && (
                <div className="absolute top-2.5 right-2.5 bg-orange-500 text-white font-mono font-extrabold text-[9px] px-2 py-0.5 rounded flex items-center gap-1 shadow-sm">
                  <Copy className="w-3 h-3" /> Similar Shot
                </div>
              )}

              {file.score && file.score >= 0.95 && (
                <div className="absolute bottom-2.5 left-2.5 bg-emerald-600 text-white font-bold text-[9px] px-2 py-0.5 rounded shadow-sm">
                  ★ Best Candid
                </div>
              )}
            </div>

            {/* Content & Metadata block */}
            <div className="p-4.5 space-y-3 bg-white">
              <div>
                <span className="text-[10px] font-mono text-slate-400 truncate block" title={file.name}>{file.name}</span>
                <span className="text-2xs text-slate-500 mt-1 block font-medium">Folder: <span className="font-bold text-slate-700">{file.folderType}</span></span>
              </div>

              {/* Display Auto tags list */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {file.aiTags?.map(tag => (
                  <span
                    key={tag}
                    onClick={() => setSearchTerm(tag)}
                    className="px-2 py-0.5 rounded-lg bg-slate-50 text-slate-500 text-[10px] border border-slate-100 hover:border-orange-500 hover:bg-slate-100 hover:text-orange-700 cursor-pointer transition-all"
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              {/* Face identification index */}
              {file.faceClustered && (
                <div className="border-t border-slate-100 pt-2.5 flex items-center gap-1.5 text-2xs text-slate-450 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                  Matched Person: <span className="font-extrabold text-orange-700 font-mono">{file.faceClustered}</span>
                </div>
              )}
            </div>

          </div>
        ))}

        {filteredFiles.length === 0 && (
          <div className="col-span-full border border-dashed border-slate-200 text-slate-450 bg-slate-50 rounded-3xl py-16 text-center text-xs">
            No photos found matching your search or filters. Try scanning again.
          </div>
        )}
      </div>

    </div>
  );
}
