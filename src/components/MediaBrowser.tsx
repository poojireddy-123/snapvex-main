import React, { useState, useEffect } from "react";
import { Event, MediaFile, Studio, FolderType, Role } from "../types";
import {
  Folder,
  Upload,
  Download,
  File,
  Image,
  Video,
  HardDrive,
  AlertTriangle,
  CheckCircle,
  FileText,
  ChevronRight,
  Clock,
  Database,
  ArrowRight
} from "lucide-react";
import { motion } from "motion/react";

interface MediaBrowserProps {
  currentRole: Role;
  studio: Studio;
  activeEvent: Event | null;
  events: Event[];
  mediaFiles: MediaFile[];
  onUploadFile: (eventId: string, folderType: FolderType, name: string, sizeMb: number) => void;
  onRequestStorageConnect: (provider: "GoogleDrive" | "OneDrive") => void;
  onSelectStorageProvider: (provider: Studio["activeStorageProvider"]) => void;
  onSelectEvent: (eventId: string) => void;
  onBulkDeleteFiles?: (fileIds: string[]) => void;
  onBulkMoveFiles?: (fileIds: string[], targetFolder: FolderType) => void;
}

export default function MediaBrowser({
  currentRole,
  studio,
  activeEvent,
  events,
  mediaFiles,
  onUploadFile,
  onRequestStorageConnect,
  onSelectStorageProvider,
  onSelectEvent,
  onBulkDeleteFiles,
  onBulkMoveFiles
}: MediaBrowserProps) {
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [selectedFolder, setSelectedFolder] = useState<FolderType>("RAW Photos");
  const [simulatedFileName, setSimulatedFileName] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [selectedFileIds, setSelectedFileIds] = useState<string[]>([]);

  useEffect(() => {
    setSelectedFileIds([]);
  }, [selectedFolder, activeEvent]);

  // Filter events matching studio
  const studioEvents = events.filter((e) => e.studioId === studio.id);

  // Storage providers checks
  const isDriveApproved = studio.googleDriveRequestStatus === "Approved";
  const isOneDriveApproved = studio.oneDriveRequestStatus === "Approved";

  // Folders array for Auto-Generated list
  const folders: FolderType[] = [
    "RAW Photos",
    "RAW Videos",
    "Edited Photos",
    "Edited Videos",
    "Album Design",
    "Client Selection",
    "Delivery",
    "Archive"
  ];

  // Files of selected folder in active event
  const currentFiles = activeEvent
    ? mediaFiles.filter((f) => f.eventId === activeEvent.id && f.folderType === selectedFolder)
    : [];

  const handleManualUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEvent || !simulatedFileName) return;

    // Choose file extension based on folder
    let extension = ".jpg";
    if (selectedFolder.includes("Videos")) extension = ".mp4";
    else if (selectedFolder.includes("RAW")) extension = ".NEF";
    else if (selectedFolder.includes("Design")) extension = ".pdf";

    const finalName = simulatedFileName.endsWith(extension) ? simulatedFileName : `${simulatedFileName}${extension}`;
    const mockSize = parseFloat((Math.random() * 20 + 2).toFixed(1));

    onUploadFile(activeEvent.id, selectedFolder, finalName, mockSize);
    setSimulatedFileName("");
  };

  const processFiles = (files: FileList | null) => {
    if (!files || !activeEvent) return;

    Array.from(files).forEach((file) => {
      const sizeMb = parseFloat((file.size / (1024 * 1024)).toFixed(2));
      onUploadFile(activeEvent.id, selectedFolder, file.name, sizeMb);
    });

    if (files.length > 0) {
      alert(`Success: ${files.length} file(s) uploaded instantly to ${selectedFolder}.`);
    }

    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    processFiles(e.target.files);
  };

  const handleDragSubmit = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    processFiles(e.dataTransfer.files);
  };

  // Quota calculation flags
  const storageRatio = studio.packageUsedGb / studio.packageLimitGb;
  const isWarningStatus = storageRatio >= 0.8 && storageRatio < 0.9;
  const isCriticalStatus = storageRatio >= 0.9 && storageRatio < 1.0;
  const isLimitReached = storageRatio >= 1.0;

  return (
    <div id="media-browser-module" className="space-y-6 text-slate-800">

      {/* Storage Connectivity Controls & Warn Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Left Quota Monitor */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Database className="w-4.5 h-4.5 text-orange-600" /> Active Storage Space (Free Plan)
            </h3>
            <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-lg border border-slate-200/50">
              Storage Limits
            </span>
          </div>

          <div className="space-y-2.5">
            <div className="flex justify-between items-end text-xs font-semibold">
              <span className="text-slate-500">Storage Used:</span>
              <span className="text-slate-900 font-extrabold">{studio.packageUsedGb.toFixed(2)} GB / {studio.packageLimitGb} GB limit</span>
            </div>

            {/* Quota slider bar */}
            <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${isLimitReached ? "bg-red-600" : isCriticalStatus ? "bg-amber-600 animate-pulse" : "bg-orange-600"
                  }`}
                style={{ width: `${Math.min(100, storageRatio * 100)}%` }}
              />
            </div>

            {/* Inline Warnings depending on threshold criteria */}
            {isWarningStatus && (
              <div className="p-3 bg-amber-50 border border-amber-100 text-amber-700 rounded-xl text-[10px] font-medium flex items-center gap-2 animate-pulse">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" /> Storage warning: You are nearing the limit ({(storageRatio * 100).toFixed(0)}%). Consider purging RAW files or connecting external providers.
              </div>
            )}

            {isCriticalStatus && (
              <div className="p-3 bg-red-50 border border-red-100 text-red-700 rounded-xl text-[10px] font-bold flex items-center gap-2">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" /> Critical storage alert: Your files count represents {(storageRatio * 100).toFixed(0)}% storage capacity. Photographers will be blocked from uploading raw soon.
              </div>
            )}

            {isLimitReached && (
              <div className="p-3.5 bg-red-100 border border-red-300 text-red-700 rounded-xl text-[10px] font-extrabold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" /> Quota exceeded! All photographer raw uploads blocked. Switch active storage to Google Drive / OneDrive or ask Super-Admin for an emergency grant.
              </div>
            )}
          </div>
        </div>

        {/* Right Active Storage Provider Selection Block */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col justify-between gap-4">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Media Location</h3>
              <p className="text-[10px] text-slate-500 mt-1">Choose where your files are saved</p>
            </div>

            {/* Native swapper */}
            <select
              value={studio.activeStorageProvider}
              onChange={(e) => onSelectStorageProvider(e.target.value as Studio["activeStorageProvider"])}
              className="bg-slate-50 border border-slate-200 text-slate-800 text-xs py-1.5 px-2.5 rounded-xl font-semibold focus:ring-orange-500 focus:outline-none"
            >
              <option value="PlatformSpace">Platform Space</option>
              <option value="GoogleDrive">Google Drive Hub</option>
              <option value="OneDrive">OneDrive Workspace</option>
            </select>
          </div>

          <div className="space-y-2">
            {/* Google Drive credentials status */}
            <div className="bg-slate-50 p-3 border border-slate-100 rounded-2xl flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-orange-500" />
                <span className="text-[10px] font-mono font-bold text-slate-700">Google Drive API</span>
              </div>
              <div>
                {isDriveApproved ? (
                  <span className="text-[10px] bg-emerald-50 text-emerald-600 font-bold px-2 py-0.5 rounded-lg">Connected</span>
                ) : (
                  <button
                    onClick={() => onRequestStorageConnect("GoogleDrive")}
                    className="px-2.5 py-1 bg-orange-600 hover:bg-orange-700 text-white font-semibold text-[10px] rounded-lg cursor-pointer"
                  >
                    Connect API
                  </button>
                )}
              </div>
            </div>

            {/* OneDrive status tracker */}
            <div className="bg-slate-50 p-3 border border-slate-100 rounded-2xl flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-orange-600" />
                <span className="text-[10px] font-mono font-bold text-slate-700">OneDrive Graph API</span>
              </div>
              <div>
                {isOneDriveApproved ? (
                  <span className="text-[10px] bg-emerald-50 text-emerald-600 font-bold px-2 py-0.5 rounded-lg">Connected</span>
                ) : (
                  <button
                    onClick={() => onRequestStorageConnect("OneDrive")}
                    className="px-2.5 py-1 bg-orange-600 hover:bg-orange-700 text-white font-semibold text-[10px] rounded-lg cursor-pointer"
                  >
                    Connect API
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Main event selection workspace panels */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">

        {/* Left Side: Events navigation lists */}
        <div className="md:col-span-1 space-y-4">
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-3">
            <h4 className="text-xs font-bold text-slate-900 border-b border-slate-100 pb-2">Choose Active Shoot</h4>
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {studioEvents.map((ev) => (
                <button
                  key={ev.id}
                  onClick={() => onSelectEvent(ev.id)}
                  className={`w-full text-left p-3 rounded-2xl border transition-all text-xs cursor-pointer ${activeEvent && activeEvent.id === ev.id
                    ? "bg-orange-50/70 border-orange-500 text-orange-700 font-bold"
                    : "bg-slate-50/70 border-slate-100 text-slate-655 hover:border-slate-350"
                    }`}
                >
                  <span className="font-bold block truncate" title={ev.name}>{ev.name}</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">{ev.location}</span>
                </button>
              ))}

              {studioEvents.length === 0 && (
                <div className="text-[10px] text-slate-405 italic text-center py-4">
                  No active events. Select a lead in CRM and move to booked stage first.
                </div>
              )}
            </div>
          </div>

          {/* Autogenerated folders directory list */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-2.5">
            <h4 className="text-xs font-bold text-slate-900 border-b border-slate-100 pb-2">Client Delivery Folders</h4>
            <div className="space-y-1.5">
              {folders.map((fold) => {
                const count = activeEvent
                  ? mediaFiles.filter((f) => f.eventId === activeEvent.id && f.folderType === fold).length
                  : 0;

                return (
                  <button
                    key={fold}
                    onClick={() => setSelectedFolder(fold)}
                    className={`w-full text-left px-3.5 py-2.5 text-2xs rounded-xl flex justify-between items-center cursor-pointer transition-colors ${selectedFolder === fold
                      ? "bg-slate-950 text-white font-black shadow-xs"
                      : "text-slate-800 hover:bg-slate-200/70 hover:text-slate-950 font-extrabold"
                      }`}
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <Folder className="w-3.5 h-3.5 text-orange-500 shrink-0" /> {fold}
                    </span>
                    <span className="text-[10px] font-bold bg-slate-200 text-slate-700 px-2.5 py-0.5 rounded-full">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Side: Files list of Selected Event Active Folder */}
        <div className="md:col-span-3">
          {activeEvent ? (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6">

              {/* Path descriptor heading bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-1 text-3xs font-mono text-slate-400 uppercase tracking-wide">
                    <span>{studio.name}</span>
                    <ChevronRight className="w-3 h-3" />
                    <span>{activeEvent.name}</span>
                    <ChevronRight className="w-3 h-3" />
                    <span className="text-orange-600 font-bold">{selectedFolder}</span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mt-1">Uploaded Files</h3>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono bg-orange-50 text-orange-600 font-bold px-2.5 py-1 rounded-xl">
                    Synced API: {studio.activeStorageProvider}
                  </span>
                </div>
              </div>

              {/* Upload Panel (blocked if role client, otherwise drag & drop enabled) */}
              {currentRole !== Role.CLIENT && (
                <div className="grid grid-cols-1 md:grid-cols-5 gap-5">

                  {/* Drag drop zone - 3/5 width */}
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={handleDragSubmit}
                    className={`md:col-span-3 border border-dashed rounded-2xl p-6 text-center flex flex-col justify-center items-center gap-1.5 transition-colors cursor-pointer group ${dragOver
                      ? "bg-orange-50 border-orange-600"
                      : "bg-slate-50 border-slate-200 hover:bg-white hover:border-orange-400 hover:shadow-lg shadow-orange-100"
                      }`}
                  >
                    <input
                      type="file"
                      multiple
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <Upload className="w-6 h-6 text-orange-500 group-hover:scale-110 transition-transform" />
                    <span className="text-xs font-bold text-slate-800">Drag & Drop media here</span>
                    <span className="text-[10px] text-orange-600 font-semibold group-hover:underline">or click to pick files</span>
                    <span className="text-3xs text-slate-400 mt-1">Permits RAW/Edited photography up to 250MB per file</span>
                  </div>

                  {/* Manual trigger entry - 2/5 width */}
                  <form onSubmit={handleManualUpload} className="md:col-span-2 bg-slate-50 p-5 border border-slate-100 rounded-2xl flex flex-col justify-between gap-3">
                    <div>
                      <label className="block text-3xs font-mono font-bold text-slate-500 uppercase pb-1">Bypass file uploader shortcut</label>
                      <input
                        type="text"
                        required
                        value={simulatedFileName}
                        onChange={(e) => setSimulatedFileName(e.target.value)}
                        placeholder="e.g. IMG_9084_RAW"
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-orange-500 placeholder:text-slate-400"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl cursor-pointer"
                    >
                      ✓ Finalize Upload
                    </button>
                  </form>

                </div>
              )}

              {/* Files catalogs lists grids */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 block">Catalog Files listings ({currentFiles.length})</span>
                  {currentFiles.length > 0 && currentRole !== Role.CLIENT && (
                    <button
                      type="button"
                      onClick={() => {
                        if (selectedFileIds.length === currentFiles.length) {
                          setSelectedFileIds([]);
                        } else {
                          setSelectedFileIds(currentFiles.map(f => f.id));
                        }
                      }}
                      className="text-xs text-orange-600 hover:text-orange-800 font-bold cursor-pointer transition-colors"
                    >
                      {selectedFileIds.length === currentFiles.length ? "Deselect All Files" : "Select All Files"}
                    </button>
                  )}
                </div>

                {selectedFileIds.length > 0 && currentRole !== Role.CLIENT && (
                  <div className="bg-orange-50 border border-orange-100 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 animate-fade-in shadow-2xs">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-orange-900">
                        {selectedFileIds.length} {selectedFileIds.length === 1 ? 'file' : 'files'} selected for bulk action:
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedFileIds([])}
                        className="text-[10px] text-slate-500 hover:text-slate-800 underline font-semibold cursor-pointer"
                      >
                        Deselect All
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      {/* BULK MOVE SELECTOR */}
                      <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-2 py-1">
                        <span className="text-[10px] text-slate-500 font-bold uppercase font-mono">Move To:</span>
                        <select
                          onChange={(e) => {
                            const targetFolder = e.target.value as FolderType;
                            if (targetFolder) {
                              if (onBulkMoveFiles) {
                                onBulkMoveFiles(selectedFileIds, targetFolder);
                              } else {
                                alert(`Mock: Bulk moved ${selectedFileIds.length} files to ${targetFolder}`);
                              }
                              setSelectedFileIds([]);
                              e.target.value = "";
                            }
                          }}
                          className="bg-transparent text-xs text-slate-800 font-bold focus:outline-none cursor-pointer"
                          defaultValue=""
                        >
                          <option value="" disabled>-- Select target folder --</option>
                          {folders.filter(f => f !== selectedFolder).map(f => (
                            <option key={f} value={f}>{f}</option>
                          ))}
                        </select>
                      </div>

                      {/* BULK DELETE BUTTON */}
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`Are you sure you want to permanently delete these ${selectedFileIds.length} files from storage?`)) {
                            if (onBulkDeleteFiles) {
                              onBulkDeleteFiles(selectedFileIds);
                            } else {
                              alert(`Mock: Bulk deleted ${selectedFileIds.length} files.`);
                            }
                            setSelectedFileIds([]);
                          }
                        }}
                        className="px-3.5 py-1.5 bg-red-600 hover:bg-red-750 text-white rounded-xl text-3xs font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        🗑 Delete Selected
                      </button>
                    </div>
                  </div>
                )}

                {currentFiles.length === 0 ? (
                  <div className="border border-dashed border-slate-200 py-16 text-center text-xs text-slate-400 rounded-2xl bg-slate-50">
                    No files found in directory path. Drag photographs above to begin file sync loops.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {currentFiles.map((file) => {
                      const isSelected = selectedFileIds.includes(file.id);
                      return (
                        <div key={file.id} className={`bg-slate-50 border rounded-2xl p-4 transition-all hover:bg-white hover:shadow-xs flex flex-col justify-between gap-3.5 group relative ${isSelected ? 'border-orange-400 bg-orange-50/15' : 'border-slate-100 hover:border-slate-350'}`}>

                          {/* Checked Checkbox indicator */}
                          {currentRole !== Role.CLIENT && (
                            <div className="absolute top-3 right-3 z-10">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => {
                                  if (isSelected) {
                                    setSelectedFileIds(selectedFileIds.filter(id => id !== file.id));
                                  } else {
                                    setSelectedFileIds([...selectedFileIds, file.id]);
                                  }
                                }}
                                className="w-4 h-4 text-orange-600 border-slate-300 rounded focus:ring-orange-500 cursor-pointer"
                              />
                            </div>
                          )}

                          <div className={`flex items-start gap-3 ${currentRole !== Role.CLIENT ? 'pr-6' : ''}`}>
                            <div className="w-10 h-10 bg-white border border-slate-200/50 rounded-xl flex items-center justify-center shrink-0 shadow-2xs">
                              {file.name.endsWith(".mp4") ? (
                                <Video className="w-5 h-5 text-[#9333ea]" />
                              ) : file.name.endsWith(".pdf") ? (
                                <FileText className="w-5 h-5 text-[#ea580c]" />
                              ) : (
                                <Image className="w-5 h-5 text-orange-500" />
                              )}
                            </div>
                            <div className="truncate">
                              <span className="text-xs font-bold text-slate-900 block truncate" title={file.name}>
                                {file.name}
                              </span>
                              <span className="text-3xs text-slate-400 block font-mono">{(file.sizeMb).toFixed(1)} MB</span>
                            </div>
                          </div>

                          <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                            <span className="text-3xs text-slate-400 font-mono">Synced on Drive</span>
                            <a
                              href={file.url}
                              target="_blank"
                              rel="noreferrer"
                              className="px-2.5 py-1 bg-white hover:bg-orange-50 hover:text-orange-700 text-slate-600 rounded-lg text-3xs border border-slate-200 shadow-2xs cursor-pointer font-bold transition-all inline-flex items-center gap-1"
                            >
                              <Download className="w-3 h-3" /> Download Link
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

            </div>
          ) : (
            <div className="bg-white border border-slate-200 text-slate-800 rounded-3xl p-8 py-20 text-center shadow-sm space-y-4">
              <Folder className="w-12 h-12 text-slate-400 mx-auto" />
              <div>
                <h3 className="font-extrabold text-slate-950 text-sm">No Event Selected</h3>
                <p className="text-xs text-slate-800 mt-1 max-w-xs mx-auto leading-normal font-bold">
                  To browse the automated directory, select an active event from the ledger view on the left column dashboard.
                </p>
              </div>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
