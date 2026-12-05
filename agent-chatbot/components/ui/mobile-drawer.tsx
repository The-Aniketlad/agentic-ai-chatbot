"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { XIcon } from "@animateicons/react/lucide";

/**
 * Responsive hook that detects mobile/phone viewports (< 768px).
 * Defaults to false on SSR to prevent hydration mismatch.
 */
export function useIsMobile(breakpoint = 768): boolean {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${breakpoint - 1}px)`);
    const update = () => setIsMobile(mq.matches);
    update();

    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", update);
      return () => mq.removeEventListener("change", update);
    } else {
      mq.addListener(update);
      return () => mq.removeListener(update);
    }
  }, [breakpoint]);

  return isMobile;
}

export interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  headerIcon?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  isDark?: boolean;
  accentColor?: string;
  maxHeightClass?: string;
}

/**
 * Native-feeling Mobile Bottom Sheet Drawer (inspired by @reui/c-drawer-3 & ChatGPT/Claude mobile sheets).
 * Features drag-pill indicator, backdrop tap-to-close, safe-area-bottom padding, and animated close button.
 */
export function MobileDrawer({
  isOpen,
  onClose,
  title,
  subtitle,
  headerIcon,
  children,
  footer,
  isDark = true,
  accentColor = "#a855f7",
  maxHeightClass = "max-h-[85dvh]",
}: MobileDrawerProps) {
  const [mounted, setMounted] = useState(false);
  const [touchStartY, setTouchStartY] = useState<number | null>(null);
  const [dragOffsetY, setDragOffsetY] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setDragOffsetY(0);
      return;
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!mounted || !isOpen) return null;

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartY(e.touches[0].clientY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartY === null) return;
    const delta = e.touches[0].clientY - touchStartY;
    if (delta > 0) {
      setDragOffsetY(delta);
    }
  };

  const handleTouchEnd = () => {
    if (dragOffsetY > 90) {
      onClose();
    }
    setTouchStartY(null);
    setDragOffsetY(0);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[999999] flex items-end justify-center bg-black/65 backdrop-blur-sm animate-in fade-in-0 duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          transform: dragOffsetY > 0 ? `translateY(${dragOffsetY}px)` : undefined,
          transition: dragOffsetY > 0 ? "none" : "transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
          borderColor: isDark ? `${accentColor}40` : undefined,
          background: isDark
            ? `linear-gradient(180deg, ${accentColor}16 0%, rgba(12, 14, 22, 0.97) 140px)`
            : undefined,
          boxShadow: isDark
            ? `0 -12px 45px rgba(0, 0, 0, 0.85), 0 0 28px ${accentColor}25`
            : "0 -12px 40px rgba(85, 45, 145, 0.22)",
        }}
        className={`w-full rounded-t-[26px] border-t border-x flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-250 pb-safe ${maxHeightClass} ${
          isDark
            ? "bg-[#0c0e16]/95 text-white backdrop-blur-2xl"
            : "bg-white/98 border-purple-200 text-purple-950 backdrop-blur-2xl"
        }`}
      >
        {/* Drag Pill Handle Area (Swipe down to dismiss) */}
        <div
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="w-full pt-3 pb-2 flex items-center justify-center cursor-grab active:cursor-grabbing touch-none shrink-0"
        >
          <div
            style={isDark ? { backgroundColor: `${accentColor}60` } : undefined}
            className={`w-11 h-1.5 rounded-full ${
              isDark ? "" : "bg-purple-300"
            }`}
          />
        </div>

        {/* Optional Sheet Header */}
        {(title || subtitle) && (
          <div
            style={isDark ? { borderColor: `${accentColor}26` } : undefined}
            className={`px-4 pb-3 pt-0.5 flex items-center justify-between border-b shrink-0 ${
              isDark ? "" : "border-purple-100"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {headerIcon && <div className="shrink-0">{headerIcon}</div>}
              <div className="min-w-0">
                {title && <h3 className="text-sm font-bold truncate">{title}</h3>}
                {subtitle && <p className="text-[11px] opacity-65 truncate">{subtitle}</p>}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              style={isDark ? { color: accentColor } : undefined}
              className={`min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                isDark ? "hover:bg-white/10" : "hover:bg-purple-100 text-purple-900"
              }`}
              aria-label="Close drawer"
            >
              <XIcon size={18} duration={0.6} />
            </button>
          </div>
        )}

        {/* Scrollable Sheet Content */}
        <div className="flex-1 overflow-y-auto overscroll-contain no-scrollbar">
          {children}
        </div>

        {/* Optional Sticky Footer */}
        {footer && (
          <div
            className={`px-4 py-3 border-t shrink-0 ${
              isDark ? "border-purple-500/20 bg-purple-950/30" : "border-purple-100 bg-purple-50/50"
            }`}
          >
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
