"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { Artifact } from "@/lib/artifact-parser";

export type ViewportMode = "desktop" | "tablet" | "mobile";

interface SandboxedPreviewProps {
  artifact: Artifact;
  isDark: boolean;
  viewport?: ViewportMode;
  onViewportChange?: (mode: ViewportMode) => void;
}

export function SandboxedPreview({
  artifact,
  isDark,
  viewport = "desktop",
  onViewportChange,
}: SandboxedPreviewProps) {
  const [reloadKey, setReloadKey] = useState(0);
  const [runtimeError, setRuntimeError] = useState<string | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Reset errors when code or reloadKey changes
  useEffect(() => {
    setRuntimeError(null);
  }, [artifact.code, reloadKey]);

  // Handle error messages from iframe
  useEffect(() => {
    function handleIframeMessage(e: MessageEvent) {
      if (e.data && e.data.type === "SANDBOX_RUNTIME_ERROR") {
        setRuntimeError(e.data.message || "An unexpected error occurred in preview.");
      }
    }
    window.addEventListener("message", handleIframeMessage);
    return () => window.removeEventListener("message", handleIframeMessage);
  }, []);

  // Generate safe HTML bundle for iframe
  const srcDoc = useMemo(() => {
    const rawCode = artifact.code;
    const lang = (artifact.language || "").toLowerCase();

    // Check if this is an SVG (by lang or by containing <svg... </svg>)
    const lower = rawCode.toLowerCase();
    const hasSvgTags = lower.includes("<svg") && lower.includes("</svg>");
    const isSvg = lang === "svg" || hasSvgTags;

    // Check if this is React component
    const isReact =
      lang === "tsx" ||
      lang === "jsx" ||
      rawCode.includes("import React") ||
      rawCode.includes("export default function") ||
      (rawCode.includes("function ") && rawCode.includes("return (") && lower.includes("<"));

    // Common error reporting script
    const errorCatcherScript = `
      <script>
        window.onerror = function(message, source, lineno, colno, error) {
          window.parent.postMessage({
            type: 'SANDBOX_RUNTIME_ERROR',
            message: message + (lineno ? ' (Line ' + lineno + ')' : '')
          }, '*');
          return false;
        };
        window.addEventListener('unhandledrejection', function(event) {
          window.parent.postMessage({
            type: 'SANDBOX_RUNTIME_ERROR',
            message: 'Unhandled Promise Rejection: ' + (event.reason ? event.reason.message || event.reason : 'Unknown')
          }, '*');
        });
      </script>
    `;

    // 1. Pure SVG Rendering (Instant, 0 dependencies, 100% offline)
    if (isSvg) {
      // Extract exact SVG block if wrapped in comments or text
      let svgContent = rawCode;
      const svgMatch = rawCode.match(/<svg[\s\S]*?<\/svg>/i);
      if (svgMatch) {
        svgContent = svgMatch[0];
      }

      return `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    ${errorCatcherScript}
    <style>
      * { box-sizing: border-box; }
      html, body {
        margin: 0;
        padding: 0;
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: ${isDark ? "#0c051a" : "#f8fafc"};
        color: ${isDark ? "#ede8f5" : "#1e1b4b"};
        overflow: auto;
      }
      .svg-container {
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 2.5rem;
        max-width: 100%;
        max-height: 100%;
      }
      svg {
        max-width: 100%;
        max-height: 80vh;
        height: auto;
        display: block;
        margin: auto;
        filter: drop-shadow(0 15px 35px rgba(0, 0, 0, 0.45));
        border-radius: 16px;
      }
    </style>
  </head>
  <body>
    <div class="svg-container">
      ${svgContent}
    </div>
  </body>
</html>`;
    }

    // 2. React (TSX / JSX) Component Live Runner
    if (isReact) {
      let componentCode = rawCode
        .replace(/import\s+[\s\S]*?from\s+['"][^'"]+['"];?/g, "")
        .replace(/export\s+default\s+/g, "const __AppExport = ")
        .replace(/export\s+/g, "");

      return `<!DOCTYPE html>
<html class="${isDark ? "dark" : ""}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
      tailwind.config = {
        darkMode: 'class',
        theme: { extend: {} }
      };
    </script>
    <script src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
    <script src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
    <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
    ${errorCatcherScript}
    <style>
      * { box-sizing: border-box; }
      body {
        margin: 0;
        padding: 1.5rem;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        background-color: ${isDark ? "#0c051a" : "#ffffff"};
        color: ${isDark ? "#ede8f5" : "#0f172a"};
        min-height: 100vh;
      }
    </style>
  </head>
  <body class="${isDark ? "dark bg-[#0c051a] text-[#ede8f5]" : "bg-white text-slate-900"}">
    <div id="root"></div>
    <script type="text/babel">
      const { useState, useEffect, useRef, useMemo, useCallback } = React;
      try {
        ${componentCode}

        const AppToRender = typeof __AppExport !== 'undefined'
          ? __AppExport
          : (typeof App !== 'undefined' ? App : (typeof Counter !== 'undefined' ? Counter : null));

        if (AppToRender) {
          const root = ReactDOM.createRoot(document.getElementById('root'));
          root.render(React.createElement(AppToRender));
        } else {
          document.getElementById('root').innerHTML = '<div style="padding:1rem;color:#f43f5e;font-family:monospace;font-size:12px;">Component definition not found. Define a component like function App().</div>';
        }
      } catch (err) {
        window.parent.postMessage({
          type: 'SANDBOX_RUNTIME_ERROR',
          message: err.message
        }, '*');
      }
    </script>
  </body>
</html>`;
    }

    // 3. Standard HTML / CSS / JS
    const hasHtmlTag = lower.includes("<html");
    if (hasHtmlTag) {
      return rawCode
        .replace("<head>", `<head><script src="https://cdn.tailwindcss.com"></script>${errorCatcherScript}`)
        .replace("<body", `<body class="${isDark ? "dark" : ""}"`);
    }

    return `<!DOCTYPE html>
<html class="${isDark ? "dark" : ""}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
      tailwind.config = {
        darkMode: 'class',
        theme: { extend: {} }
      };
    </script>
    ${errorCatcherScript}
    <style>
      * { box-sizing: border-box; }
      body {
        margin: 0;
        padding: 1.5rem;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        background-color: ${isDark ? "#0c051a" : "#ffffff"};
        color: ${isDark ? "#ede8f5" : "#0f172a"};
        min-height: 100vh;
      }
    </style>
  </head>
  <body class="${isDark ? "dark bg-[#0c051a] text-[#ede8f5]" : "bg-white text-slate-900"}">
    ${rawCode}
  </body>
</html>`;
  }, [artifact.code, artifact.language, isDark]);

  // Viewport dimensions
  const getViewportDimensions = () => {
    switch (viewport) {
      case "mobile":
        return {
          width: "375px",
          height: "667px",
          frameClass: "rounded-3xl border-4 border-slate-700/60 shadow-2xl overflow-hidden my-auto",
        };
      case "tablet":
        return {
          width: "768px",
          height: "90%",
          frameClass: "rounded-2xl border-2 border-slate-700/50 shadow-2xl overflow-hidden my-auto",
        };
      case "desktop":
      default:
        return {
          width: "100%",
          height: "100%",
          frameClass: "w-full h-full border-none",
        };
    }
  };

  const vp = getViewportDimensions();

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center overflow-hidden">
      {/* Top Floating Viewport & Refresh Bar */}
      <div className="absolute top-3 left-4 right-4 z-20 flex items-center justify-between pointer-events-none">
        {/* Device Mode Switcher */}
        {onViewportChange && (
          <div
            className={`pointer-events-auto flex items-center gap-1 p-1 rounded-xl backdrop-blur-xl border shadow-lg transition-all ${
              isDark
                ? "bg-[#140b24]/90 border-purple-500/20 text-purple-200"
                : "bg-white/90 border-purple-200 text-purple-950"
            }`}
          >
            <button
              type="button"
              onClick={() => onViewportChange("desktop")}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                viewport === "desktop"
                  ? "bg-purple-600 text-white shadow-sm"
                  : "opacity-60 hover:opacity-100 hover:bg-white/10"
              }`}
              title="Desktop View (100%)"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <rect x="2" y="3" width="20" height="14" rx="2" strokeWidth="2" />
                <path strokeLinecap="round" strokeWidth="2" d="M8 21h8m-4-4v4" />
              </svg>
              <span className="hidden sm:inline">Desktop</span>
            </button>

            <button
              type="button"
              onClick={() => onViewportChange("tablet")}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                viewport === "tablet"
                  ? "bg-purple-600 text-white shadow-sm"
                  : "opacity-60 hover:opacity-100 hover:bg-white/10"
              }`}
              title="Tablet View (768px)"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <rect x="4" y="2" width="16" height="20" rx="2" strokeWidth="2" />
                <path strokeLinecap="round" strokeWidth="2" d="M12 18h.01" />
              </svg>
              <span className="hidden sm:inline">Tablet</span>
            </button>

            <button
              type="button"
              onClick={() => onViewportChange("mobile")}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                viewport === "mobile"
                  ? "bg-purple-600 text-white shadow-sm"
                  : "opacity-60 hover:opacity-100 hover:bg-white/10"
              }`}
              title="Mobile View (375px)"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <rect x="5" y="2" width="14" height="20" rx="2" strokeWidth="2" />
                <path strokeLinecap="round" strokeWidth="2" d="M12 18h.01" />
              </svg>
              <span className="hidden sm:inline">Mobile</span>
            </button>
          </div>
        )}

        {/* Reload / Refresh Button */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className={`p-1.5 rounded-xl backdrop-blur-xl border shadow-lg transition-all duration-200 cursor-pointer ${
              isDark
                ? "bg-[#140b24]/90 hover:bg-purple-900/60 border-purple-500/20 text-purple-200"
                : "bg-white/90 hover:bg-purple-50 border-purple-200 text-purple-950"
            }`}
            title="Reload preview"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        </div>
      </div>

      {/* Runtime Error Warning Banner */}
      {runtimeError && (
        <div className="absolute bottom-4 left-4 right-4 z-20 flex items-center gap-2.5 p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 backdrop-blur-xl shadow-xl text-xs animate-in slide-in-from-bottom duration-200">
          <svg className="w-4 h-4 shrink-0 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span className="truncate flex-1">{runtimeError}</span>
          <button
            type="button"
            onClick={() => setRuntimeError(null)}
            className="opacity-70 hover:opacity-100 text-xs font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {/* Sandboxed Iframe Container */}
      <div
        className={`relative transition-all duration-300 flex items-center justify-center ${vp.frameClass}`}
        style={{
          width: vp.width,
          height: vp.height,
          maxHeight: viewport !== "desktop" ? "85vh" : "100%",
        }}
      >
        <iframe
          key={reloadKey}
          ref={iframeRef}
          srcDoc={srcDoc}
          sandbox="allow-scripts allow-modals allow-forms allow-same-origin"
          className="w-full h-full border-none bg-transparent"
          title={`Preview of ${artifact.title}`}
        />
      </div>
    </div>
  );
}
