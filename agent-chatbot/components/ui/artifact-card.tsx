"use client";

import React, { useState } from "react";
import { Artifact } from "@/lib/artifact-parser";

interface ArtifactCardProps {
  artifact: Artifact;
  onOpenCanvas: (artifact: Artifact) => void;
  isActiveInCanvas: boolean;
  isDark: boolean;
  accentColor?: string;
}

export function ArtifactCard({
  artifact,
  onOpenCanvas,
  isActiveInCanvas,
  isDark,
  accentColor = "#a855f7",
}: ArtifactCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(artifact.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Language pill color badge
  const getBadgeStyle = () => {
    const l = artifact.language.toLowerCase();
    if (l.includes("html")) return { bg: "bg-orange-500/20 text-orange-400 border-orange-500/30", label: "HTML5" };
    if (l.includes("react") || l.includes("tsx") || l.includes("jsx"))
      return { bg: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30", label: "React" };
    if (l.includes("svg")) return { bg: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30", label: "SVG" };
    if (l.includes("css")) return { bg: "bg-pink-500/20 text-pink-400 border-pink-500/30", label: "CSS3" };
    if (l.includes("typescript") || l === "ts")
      return { bg: "bg-blue-500/20 text-blue-400 border-blue-500/30", label: "TypeScript" };
    if (l.includes("javascript") || l === "js")
      return { bg: "bg-amber-500/20 text-amber-400 border-amber-500/30", label: "JavaScript" };
    return { bg: "bg-purple-500/20 text-purple-300 border-purple-500/30", label: l.toUpperCase() };
  };

  const badge = getBadgeStyle();

  return (
    <div
      onClick={() => onOpenCanvas(artifact)}
      className={`group relative my-3 w-full rounded-2xl border transition-all duration-300 cursor-pointer overflow-hidden p-3.5 sm:p-4 select-none ${
        isActiveInCanvas
          ? isDark
            ? "bg-purple-950/40 border-purple-500/50 shadow-[0_0_25px_rgba(168,85,247,0.25)]"
            : "bg-purple-50/80 border-purple-400 shadow-md"
          : isDark
          ? "bg-[#140a24]/90 hover:bg-[#1a0e30] border-purple-500/25 hover:border-purple-500/50 hover:shadow-[0_8px_30px_rgba(0,0,0,0.5)]"
          : "bg-white/90 hover:bg-purple-50/50 border-purple-200 hover:border-purple-300 hover:shadow-md"
      }`}
    >
      {/* Top Left Glowing Indicator when active in canvas */}
      {isActiveInCanvas && (
        <div
          className="absolute top-0 left-0 right-0 h-[2px]"
          style={{
            background: `linear-gradient(90deg, transparent, ${accentColor}, transparent)`,
          }}
        />
      )}

      <div className="flex items-center justify-between gap-3">
        {/* Left: Icon & Title */}
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border transition-transform duration-300 group-hover:scale-105 shadow-sm ${
              isDark ? "bg-purple-950/60 border-purple-500/30 text-purple-300" : "bg-purple-100/70 border-purple-200 text-purple-700"
            }`}
          >
            {artifact.previewable ? (
              <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            ) : (
              <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
              </svg>
            )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h4 className="text-xs sm:text-sm font-bold truncate group-hover:text-purple-300 transition-colors">
                {artifact.title}
              </h4>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border font-semibold shrink-0 ${badge.bg}`}>
                {badge.label}
              </span>
            </div>

            <p className="text-[11px] opacity-65 truncate mt-0.5 flex items-center gap-2">
              <span>{artifact.lineCount} lines</span>
              <span>•</span>
              <span>{artifact.previewable ? "Interactive Live Preview" : "Code Snippet"}</span>
            </p>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Copy Button */}
          <button
            type="button"
            onClick={handleCopy}
            className={`p-2 rounded-xl text-xs font-medium border transition-all duration-200 cursor-pointer ${
              isDark
                ? "bg-purple-950/40 hover:bg-purple-900/60 border-purple-500/20 text-purple-200"
                : "bg-purple-50 hover:bg-purple-100 border-purple-200 text-purple-700"
            }`}
            title="Copy code"
          >
            {copied ? (
              <span className="text-emerald-400 font-semibold text-[11px] flex items-center gap-1">
                ✓
              </span>
            ) : (
              <svg className="w-3.5 h-3.5 opacity-70 group-hover:opacity-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            )}
          </button>

          {/* Open / Active Pill */}
          <div
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all duration-200 shadow-sm ${
              isActiveInCanvas
                ? "bg-purple-600 text-white shadow-purple-500/25"
                : isDark
                ? "bg-purple-500/15 group-hover:bg-purple-600 text-purple-300 group-hover:text-white border border-purple-500/30"
                : "bg-purple-100 group-hover:bg-purple-600 text-purple-700 group-hover:text-white border border-purple-200"
            }`}
          >
            {isActiveInCanvas ? (
              <>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-[11px]">Viewing Canvas</span>
              </>
            ) : (
              <>
                <span className="text-[11px]">Open Canvas</span>
                <svg className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
