"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";

interface ResizableDividerProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  onResize: (newWidthPercent: number) => void;
  isDark: boolean;
  accentColor?: string;
  onReset?: () => void;
  onDragStateChange?: (isDragging: boolean) => void;
}

export function ResizableDivider({
  containerRef,
  onResize,
  isDark,
  accentColor = "#a855f7",
  onReset,
  onDragStateChange,
}: ResizableDividerProps) {
  const [isDragging, setIsDragging] = useState(false);
  const animFrameRef = useRef<number | null>(null);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(true);
      if (onDragStateChange) onDragStateChange(true);
    },
    [onDragStateChange]
  );

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }

      animFrameRef.current = requestAnimationFrame(() => {
        const container = containerRef.current;
        if (!container) return;

        const rect = container.getBoundingClientRect();
        if (rect.width <= 0) return;

        // Calculate exact relative cursor position inside parent work area
        const relativeX = e.clientX - rect.left;
        const widthPercent = (relativeX / rect.width) * 100;

        // Clamp between 25% and 75%
        const clampedPercent = Math.max(25, Math.min(75, widthPercent));
        onResize(clampedPercent);
      });
    };

    const handleMouseUp = () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
      setIsDragging(false);
      if (onDragStateChange) onDragStateChange(false);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);

    // Apply cursor lock on document body
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, [isDragging, containerRef, onResize, onDragStateChange]);

  return (
    <>
      {/* Fullscreen transparent glass shield when dragging:
          CRITICAL: Prevents any <iframe> inside SandboxedPreview from capturing mouse events! */}
      {isDragging && (
        <div
          className="fixed inset-0 z-[999999] select-none cursor-col-resize bg-transparent"
          style={{ cursor: "col-resize" }}
        />
      )}

      <div
        onMouseDown={handleMouseDown}
        onDoubleClick={onReset}
        className={`hidden lg:flex relative w-[12px] h-full group cursor-col-resize select-none shrink-0 items-center justify-center z-40 transition-colors ${
          isDragging ? "bg-purple-500/25" : "hover:bg-purple-500/10"
        }`}
        title="Drag to resize (Double-click to reset 50/50)"
      >
        {/* Invisible wider hit-box (+- 10px on each side) so mouse never slips */}
        <div className="absolute inset-y-0 -left-2.5 -right-2.5 z-10 cursor-col-resize" />

        {/* Center Vertical Divider Line */}
        <div
          className={`w-[1px] h-full transition-colors ${
            isDragging
              ? "bg-purple-400 shadow-[0_0_12px_rgba(168,85,247,0.9)]"
              : isDark
              ? "bg-purple-500/30 group-hover:bg-purple-400"
              : "bg-purple-200 group-hover:bg-purple-400"
          }`}
        />

        {/* Center Grab Handle Pill */}
        <div
          className={`absolute top-1/2 -translate-y-1/2 w-4 h-10 rounded-full border flex items-center justify-center shadow-lg transition-transform ${
            isDragging
              ? "scale-110 bg-purple-600 text-white border-purple-400 shadow-purple-500/50"
              : isDark
              ? "bg-[#180c30] border-purple-500/40 text-purple-300 group-hover:scale-105 group-hover:bg-purple-900 group-hover:border-purple-400"
              : "bg-white border-purple-200 text-purple-700 group-hover:scale-105 group-hover:border-purple-400 shadow-sm"
          }`}
        >
          <svg className="w-2.5 h-2.5 opacity-80" viewBox="0 0 6 12" fill="currentColor">
            <circle cx="1.5" cy="2" r="1" />
            <circle cx="4.5" cy="2" r="1" />
            <circle cx="1.5" cy="6" r="1" />
            <circle cx="4.5" cy="6" r="1" />
            <circle cx="1.5" cy="10" r="1" />
            <circle cx="4.5" cy="10" r="1" />
          </svg>
        </div>
      </div>
    </>
  );
}
