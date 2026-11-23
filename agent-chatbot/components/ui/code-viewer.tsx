"use client";

import React, { useState } from "react";
import { Artifact } from "@/lib/artifact-parser";

interface CodeViewerProps {
  artifact: Artifact;
  isDark: boolean;
  accentColor?: string;
}

export function CodeViewer({
  artifact,
  isDark,
  accentColor = "#a855f7",
}: CodeViewerProps) {
  const [copied, setCopied] = useState(false);
  const [wordWrap, setWordWrap] = useState(false);

  const lines = artifact.code.split("\n");

  const handleCopy = () => {
    navigator.clipboard.writeText(artifact.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([artifact.code], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = artifact.title;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className={`w-full h-full flex flex-col font-mono text-xs overflow-hidden select-text ${
        isDark ? "bg-[#0b0517] text-purple-100" : "bg-slate-50 text-slate-800"
      }`}
    >
      {/* Code Editor Header Bar */}
      <div
        className={`px-4 py-2.5 flex items-center justify-between border-b shrink-0 select-none ${
          isDark ? "border-purple-500/20 bg-purple-950/25" : "border-purple-100 bg-white"
        }`}
      >
        {/* macOS Window Controls + Title */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="w-3 h-3 rounded-full bg-red-500/80 inline-block shadow-sm" />
            <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block shadow-sm" />
            <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block shadow-sm" />
          </div>

          <div className="flex items-center gap-2 truncate">
            <span className="font-semibold truncate">{artifact.title}</span>
            <span
              className="text-[10px] uppercase font-bold px-2 py-0.5 rounded border"
              style={{
                borderColor: `${accentColor}40`,
                backgroundColor: `${accentColor}15`,
                color: accentColor,
              }}
            >
              {artifact.language}
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Word Wrap Toggle */}
          <button
            type="button"
            onClick={() => setWordWrap(!wordWrap)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-sans font-medium border transition-colors cursor-pointer ${
              wordWrap
                ? "bg-purple-600 text-white border-purple-500 shadow-sm"
                : isDark
                ? "border-purple-500/20 hover:bg-white/5 opacity-70 hover:opacity-100"
                : "border-purple-200 hover:bg-purple-50 opacity-70 hover:opacity-100"
            }`}
            title="Toggle word wrap"
          >
            Wrap
          </button>

          {/* Copy Button */}
          <button
            type="button"
            onClick={handleCopy}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-sans font-semibold border flex items-center gap-1.5 transition-all cursor-pointer ${
              copied
                ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40"
                : isDark
                ? "bg-purple-950/40 hover:bg-purple-900/60 border-purple-500/30 text-purple-200"
                : "bg-white hover:bg-purple-50 border-purple-200 text-purple-900"
            }`}
          >
            {copied ? (
              <>
                <span>✓</span>
                <span>Copied</span>
              </>
            ) : (
              <>
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                <span>Copy</span>
              </>
            )}
          </button>

          {/* Download Button */}
          <button
            type="button"
            onClick={handleDownload}
            className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
              isDark
                ? "border-purple-500/20 hover:bg-white/5 text-purple-200 opacity-70 hover:opacity-100"
                : "border-purple-200 hover:bg-purple-50 text-purple-900 opacity-70 hover:opacity-100"
            }`}
            title="Download file"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
          </button>
        </div>
      </div>

      {/* Code Content Area with Line Numbers */}
      <div className="flex-1 overflow-auto p-4 flex">
        {/* Line Numbers Gutter */}
        <div className="select-none text-right pr-4 opacity-35 border-r border-purple-500/15 shrink-0 space-y-0 leading-relaxed text-[11px] font-mono">
          {lines.map((_, i) => (
            <div key={i}>{i + 1}</div>
          ))}
        </div>

        {/* Code Content */}
        <pre
          className={`pl-4 flex-1 m-0 font-mono text-[12px] leading-relaxed ${
            wordWrap ? "whitespace-pre-wrap break-words" : "whitespace-pre"
          }`}
        >
          <code>{artifact.code}</code>
        </pre>
      </div>
    </div>
  );
}
