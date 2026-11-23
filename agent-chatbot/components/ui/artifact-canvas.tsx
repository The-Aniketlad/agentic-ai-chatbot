"use client";

import React, { useState } from "react";
import { Artifact } from "@/lib/artifact-parser";
import { SandboxedPreview, ViewportMode } from "./sandboxed-preview";
import { CodeViewer } from "./code-viewer";

interface ArtifactCanvasProps {
  artifact: Artifact | null;
  isOpen: boolean;
  onClose: () => void;
  isDark: boolean;
  accentColor?: string;
  allArtifacts?: Artifact[];
  onSelectArtifact?: (art: Artifact) => void;
}

export function ArtifactCanvas({
  artifact,
  isOpen,
  onClose,
  isDark,
  accentColor = "#a855f7",
  allArtifacts = [],
  onSelectArtifact,
}: ArtifactCanvasProps) {
  const [activeTab, setActiveTab] = useState<"preview" | "code">("preview");
  const [viewport, setViewport] = useState<ViewportMode>("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);

  if (!isOpen || !artifact) return null;

  // If artifact is not previewable, default to code tab
  const canPreview = artifact.previewable;
  const currentTab = canPreview ? activeTab : "code";

  return (
    <div
      className={`h-full flex flex-col border-l relative overflow-hidden transition-all duration-200 ${
        isFullscreen
          ? "fixed inset-0 z-[99999] w-screen h-screen border-none"
          : "w-full"
      } ${
        isDark
          ? "bg-[#0f0721] border-purple-500/20 text-purple-100 shadow-2xl"
          : "bg-white border-purple-200 text-purple-950 shadow-xl"
      }`}
    >
      {/* 1. Canvas Top Header */}
      <div
        className={`px-4 py-3 flex items-center justify-between border-b shrink-0 z-30 ${
          isDark ? "border-purple-500/20 bg-purple-950/30" : "border-purple-100 bg-purple-50/50"
        }`}
      >
        {/* Left: Artifact Title & Meta */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border shadow-sm"
            style={{
              backgroundColor: `${accentColor}18`,
              borderColor: `${accentColor}40`,
              color: accentColor,
            }}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-xs sm:text-sm font-bold truncate">{artifact.title}</h3>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-300 font-semibold uppercase">
                v1.0
              </span>
            </div>
            <p className="text-[10px] opacity-60 truncate">Live Artifact Canvas</p>
          </div>

          {/* Multi-Artifact Switcher if more than 1 artifact exists */}
          {allArtifacts && allArtifacts.length > 1 && (
            <div className="hidden sm:flex items-center gap-1 ml-2 p-1 rounded-xl bg-purple-500/10 border border-purple-500/20 shrink-0">
              {allArtifacts.map((art, idx) => (
                <button
                  key={art.id}
                  type="button"
                  onClick={() => onSelectArtifact && onSelectArtifact(art)}
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold transition-all cursor-pointer ${
                    art.id === artifact.id
                      ? "bg-purple-600 text-white shadow-sm"
                      : "opacity-60 hover:opacity-100 hover:bg-white/10"
                  }`}
                  title={art.title}
                >
                  #{idx + 1} {art.language.toUpperCase()}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Center: Tabs [Preview] vs [Code] */}
        <div
          className={`flex items-center p-1 rounded-xl border ${
            isDark ? "bg-[#130926] border-purple-500/25" : "bg-purple-100/60 border-purple-200"
          }`}
        >
          {canPreview && (
            <button
              type="button"
              onClick={() => setActiveTab("preview")}
              className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                currentTab === "preview"
                  ? "bg-purple-600 text-white shadow-md"
                  : "opacity-60 hover:opacity-100 hover:bg-white/10"
              }`}
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              <span>Preview</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setActiveTab("code")}
            className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              currentTab === "code"
                ? "bg-purple-600 text-white shadow-md"
                : "opacity-60 hover:opacity-100 hover:bg-white/10"
            }`}
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
            </svg>
            <span>Code</span>
          </button>
        </div>

        {/* Right: Fullscreen & Close Button */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-2 rounded-xl opacity-60 hover:opacity-100 hover:bg-white/10 transition cursor-pointer"
            title={isFullscreen ? "Exit Fullscreen" : "Fullscreen Canvas"}
          >
            {isFullscreen ? (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
              </svg>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl opacity-60 hover:opacity-100 hover:bg-white/10 transition cursor-pointer"
            title="Close Canvas (re-open anytime from chat card)"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* 2. Main Canvas Body */}
      <div className="flex-1 overflow-hidden relative">
        {currentTab === "preview" && canPreview ? (
          <SandboxedPreview
            artifact={artifact}
            isDark={isDark}
            viewport={viewport}
            onViewportChange={setViewport}
          />
        ) : (
          <CodeViewer
            artifact={artifact}
            isDark={isDark}
            accentColor={accentColor}
          />
        )}
      </div>

      {/* 3. Bottom Status Bar */}
      <div
        className={`px-4 py-2 border-t flex items-center justify-between text-[11px] opacity-70 shrink-0 select-none ${
          isDark ? "border-purple-500/15 bg-purple-950/20" : "border-purple-100 bg-purple-50/40"
        }`}
      >
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>Protected Sandbox • React 19 / Tailwind Enabled</span>
        </div>
        <div className="font-mono">
          {artifact.lineCount} lines • {artifact.language.toUpperCase()}
        </div>
      </div>
    </div>
  );
}
