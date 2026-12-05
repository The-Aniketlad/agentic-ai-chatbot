"use client";

import React, { useState, useRef, useEffect, useLayoutEffect } from "react";
import { createPortal } from "react-dom";
import {
  BoltIcon,
  KeyRoundIcon,
  SlidersHorizontalIcon,
  UserRoundCogIcon,
  KeyboardIcon,
  ChevronDownIcon,
} from "@animateicons/react/lucide";
import { MobileDrawer, useIsMobile } from "./mobile-drawer";
import { UserAvatar } from "./user-avatar";
import {
  AccountSettingsModal,
  UserProfileData,
  DEFAULT_USER_PROFILE,
} from "./account-settings-modal";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

interface AccountSettingsDropdownProps {
  isDark: boolean;
  accentColor?: string;
  userName?: string;
  userDomain?: string;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onOpenProfile?: () => void;
  onOpenApiKeys?: () => void;
  onOpenResponseSettings?: () => void;
  onOpenPersonalization?: () => void;
  onOpenShortcuts?: () => void;
  onOpenUsage?: () => void;
}

export function AccountSettingsDropdown({
  isDark,
  accentColor = "#a855f7",
  userName = "Aniket Lad",
  userDomain = "developer",
  isOpen: isOpenProp,
  onOpenChange: onOpenChangeProp,
  onOpenProfile,
  onOpenApiKeys,
  onOpenResponseSettings,
  onOpenPersonalization,
  onOpenShortcuts,
  onOpenUsage,
}: AccountSettingsDropdownProps) {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const isOpen = isOpenProp !== undefined ? isOpenProp : internalIsOpen;
  const setIsOpen = (next: boolean) => {
    if (onOpenChangeProp) {
      onOpenChangeProp(next);
    } else {
      setInternalIsOpen(next);
    }
  };
  const [mounted, setMounted] = useState(false);
  const isMobile = useIsMobile();
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);

  const [profile, setProfile] = useState<UserProfileData>({
    ...DEFAULT_USER_PROFILE,
    name: userName || "Aniket Lad",
    role: (userDomain.toUpperCase() as UserProfileData["role"]) || "DEVELOPER",
  });

  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const boltIconRef = useRef<{ startAnimation: () => void; stopAnimation: () => void } | null>(null);
  const keyIconRef = useRef<{ startAnimation: () => void; stopAnimation: () => void } | null>(null);
  const sliderIconRef = useRef<{ startAnimation: () => void; stopAnimation: () => void } | null>(null);
  const appearIconRef = useRef<{ startAnimation: () => void; stopAnimation: () => void } | null>(null);
  const keyboardIconRef = useRef<{ startAnimation: () => void; stopAnimation: () => void } | null>(null);

  const [coords, setCoords] = useState<{ top: number; left: number; width: number } | null>(null);

  useEffect(() => {
    setMounted(true);
    const loadProfile = () => {
      try {
        const stored = localStorage.getItem("astra_user_profile");
        if (stored) {
          setProfile({ ...DEFAULT_USER_PROFILE, ...JSON.parse(stored) });
        }
      } catch (e) {
        console.error("Error loading user profile", e);
      }
    };
    loadProfile();

    const handleProfileSync = (e: Event) => {
      const detail = (e as CustomEvent<UserProfileData>).detail;
      if (detail) {
        setProfile(detail);
      } else {
        loadProfile();
      }
    };
    window.addEventListener("astra_profile_updated", handleProfileSync);
    return () => window.removeEventListener("astra_profile_updated", handleProfileSync);
  }, []);

  const updatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const cardWidth = 276;
    const left = Math.max(16, Math.min(rect.left + 4, window.innerWidth - cardWidth - 16));

    setCoords({
      top: rect.top - 10,
      left,
      width: cardWidth,
    });
  };

  useIsomorphicLayoutEffect(() => {
    if (isOpen) {
      updatePosition();
      window.addEventListener("scroll", updatePosition, true);
      window.addEventListener("resize", updatePosition);
      return () => {
        window.removeEventListener("scroll", updatePosition, true);
        window.removeEventListener("resize", updatePosition);
      };
    } else {
      setCoords(null);
    }
  }, [isOpen]);

  // Click outside listener
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (
        triggerRef.current &&
        !triggerRef.current.contains(target) &&
        dropdownRef.current &&
        !dropdownRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Escape key listener
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const dropdownMenuContent = (
    <div className="p-1.5 md:p-0">
      {/* Header: User Profile Details (Clicking this card opens the new Account Settings / Avatar Module!) */}
      <button
        type="button"
        onClick={() => {
          if (!onOpenChangeProp) setIsOpen(false);
          if (onOpenProfile) {
            onOpenProfile();
          } else {
            setIsAccountModalOpen(true);
          }
        }}
        style={
          isDark
            ? {
                backgroundColor: `${accentColor}16`,
                borderColor: `${accentColor}38`,
              }
            : {
                borderColor: `${accentColor}30`,
              }
        }
        className={`w-full p-2.5 rounded-xl flex items-center justify-between mb-1 text-left transition-all duration-200 cursor-pointer group/user border ${
          isDark
            ? "hover:brightness-125"
            : "bg-white/60 hover:bg-white/90"
        }`}
        title="Click to manage profile, 3D Nuboo avatar, and account"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="relative shrink-0">
            <UserAvatar
              type={profile.avatarType}
              photoUrl={profile.avatarPhoto}
              name={profile.name}
              size={32}
              expression={profile.nubooExpression}
              bodyColor={profile.nubooColor || "#a855f7"}
              accentColor={profile.nubooColor || accentColor}
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="text-xs font-semibold truncate leading-tight transition-colors">
                {profile.name}
              </p>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
            </div>
            <p className="text-[10px] opacity-60 truncate">{profile.plan}</p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <span
            className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded-md font-semibold tracking-wider border transition-all duration-300"
            style={{
              borderColor: `${accentColor}40`,
              color: accentColor,
              backgroundColor: `${accentColor}18`,
            }}
          >
            {profile.role}
          </span>
          <svg
            style={{ color: accentColor }}
            className="w-3.5 h-3.5 opacity-60 group-hover/user:opacity-100 group-hover/user:translate-x-0.5 transition-all"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </button>

      {/* Section Divider */}
      <div
        style={isDark ? { backgroundColor: `${accentColor}26` } : undefined}
        className={`h-px my-1 ${isDark ? "" : "bg-purple-100"}`}
      />

      {/* Menu Section 1: AI & Keys */}
      <div className="space-y-0.5">
        <div className="px-2 py-1 text-[10px] font-bold tracking-wider uppercase opacity-50 select-none">
          Configuration
        </div>

        {/* 1. Custom API Keys */}
        <button
          type="button"
          onClick={() => {
            if (onOpenApiKeys) onOpenApiKeys();
            if (!onOpenChangeProp) setIsOpen(false);
          }}
          onMouseEnter={() => keyIconRef.current?.startAnimation()}
          onMouseLeave={() => keyIconRef.current?.stopAnimation()}
          className={`w-full flex items-center justify-between px-2.5 py-2.5 md:py-2 rounded-xl text-xs font-medium transition-colors select-none cursor-pointer group/item text-left ${
            isDark
              ? "hover:bg-white/10 text-zinc-100"
              : "hover:bg-purple-100/60 text-purple-950"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div
              style={isDark ? { backgroundColor: `${accentColor}20` } : undefined}
              className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-transform duration-200 group-hover/item:scale-105 ${
                isDark ? "" : "bg-purple-100"
              }`}
            >
              <KeyRoundIcon
                ref={keyIconRef}
                size={16}
                duration={1}
                color={accentColor}
              />
            </div>
            <span>Custom API Keys</span>
          </div>
          <span
            style={{
              backgroundColor: `${accentColor}16`,
              borderColor: `${accentColor}40`,
              color: accentColor,
            }}
            className="text-[9px] font-mono px-1.5 py-0.5 rounded border"
          >
            BYOK
          </span>
        </button>

        {/* 2. AI Response Settings */}
        <button
          type="button"
          onClick={() => {
            if (onOpenResponseSettings) onOpenResponseSettings();
            if (!onOpenChangeProp) setIsOpen(false);
          }}
          onMouseEnter={() => sliderIconRef.current?.startAnimation()}
          onMouseLeave={() => sliderIconRef.current?.stopAnimation()}
          className={`w-full flex items-center justify-between px-2.5 py-2.5 md:py-2 rounded-xl text-xs font-medium transition-colors select-none cursor-pointer group/item text-left ${
            isDark
              ? "hover:bg-white/10 text-zinc-100"
              : "hover:bg-purple-100/60 text-purple-950"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div
              style={isDark ? { backgroundColor: `${accentColor}20` } : undefined}
              className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-transform duration-200 group-hover/item:scale-105 ${
                isDark ? "" : "bg-purple-100"
              }`}
            >
              <SlidersHorizontalIcon
                ref={sliderIconRef}
                size={16}
                duration={1}
                color={accentColor}
              />
            </div>
            <span>AI Response Settings</span>
          </div>
          <span
            style={{
              backgroundColor: `${accentColor}16`,
              borderColor: `${accentColor}40`,
              color: accentColor,
            }}
            className="text-[9px] font-mono px-1.5 py-0.5 rounded border"
          >
            Style
          </span>
        </button>

        {/* 3. Appearance & Personalization */}
        <button
          type="button"
          onClick={() => {
            if (onOpenPersonalization) onOpenPersonalization();
            if (!onOpenChangeProp) setIsOpen(false);
          }}
          onMouseEnter={() => appearIconRef.current?.startAnimation()}
          onMouseLeave={() => appearIconRef.current?.stopAnimation()}
          className={`w-full flex items-center justify-between px-2.5 py-2.5 md:py-2 rounded-xl text-xs font-medium transition-colors select-none cursor-pointer group/item text-left ${
            isDark
              ? "hover:bg-white/10 text-zinc-100"
              : "hover:bg-purple-100/60 text-purple-950"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div
              style={isDark ? { backgroundColor: `${accentColor}20` } : undefined}
              className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-transform duration-200 group-hover/item:scale-105 ${
                isDark ? "" : "bg-purple-100"
              }`}
            >
              <UserRoundCogIcon
                ref={appearIconRef}
                size={16}
                duration={1}
                color={accentColor}
              />
            </div>
            <span>Appearance & Performance</span>
          </div>
          <span
            style={{
              backgroundColor: `${accentColor}16`,
              borderColor: `${accentColor}40`,
              color: accentColor,
            }}
            className="text-[9px] font-mono px-1.5 py-0.5 rounded border"
          >
            Theme
          </span>
        </button>
      </div>

      {/* Section Divider */}
      <div
        style={isDark ? { backgroundColor: `${accentColor}26` } : undefined}
        className={`h-px my-1.5 ${isDark ? "" : "bg-purple-100"}`}
      />

      {/* Menu Section 2: System */}
      <div className="space-y-0.5">
        <div className="px-2 py-1 text-[10px] font-bold tracking-wider uppercase opacity-50 select-none">
          System
        </div>

        {/* 4. Keyboard Shortcuts (Desktop / Tablet only - hidden on phone screens) */}
        {!isMobile && (
          <button
            type="button"
            onClick={() => {
              if (onOpenShortcuts) onOpenShortcuts();
              if (!onOpenChangeProp) setIsOpen(false);
            }}
            onMouseEnter={() => keyboardIconRef.current?.startAnimation()}
            onMouseLeave={() => keyboardIconRef.current?.stopAnimation()}
            className={`w-full flex items-center justify-between px-2.5 py-2.5 md:py-2 rounded-xl text-xs font-medium transition-colors select-none cursor-pointer group/item text-left ${
              isDark
                ? "hover:bg-white/10 text-zinc-100"
                : "hover:bg-purple-100/60 text-purple-950"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div
                style={isDark ? { backgroundColor: `${accentColor}20` } : undefined}
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-transform duration-200 group-hover/item:scale-105 ${
                  isDark ? "" : "bg-purple-100"
                }`}
              >
                <KeyboardIcon
                  ref={keyboardIconRef}
                  size={16}
                  duration={1}
                  color={accentColor}
                />
              </div>
              <span>Keyboard Shortcuts</span>
            </div>
            <span
              style={{
                backgroundColor: `${accentColor}16`,
                borderColor: `${accentColor}40`,
                color: accentColor,
              }}
              className="text-[9px] font-mono px-1.5 py-0.5 rounded border"
            >
              ⌘K
            </span>
          </button>
        )}

        {/* 5. Agent Token Usage */}
        {onOpenUsage && (
          <button
            type="button"
            onClick={() => {
              onOpenUsage();
              if (!onOpenChangeProp) setIsOpen(false);
            }}
            className={`w-full flex items-center justify-between px-2.5 py-2.5 md:py-2 rounded-xl text-xs font-medium transition-colors select-none cursor-pointer group/item text-left ${
              isDark
                ? "hover:bg-white/10 text-zinc-100"
                : "hover:bg-purple-100/60 text-purple-950"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div
                style={isDark ? { backgroundColor: `${accentColor}20` } : undefined}
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-transform duration-200 group-hover/item:scale-105 ${
                  isDark ? "" : "bg-purple-100"
                }`}
              >
                <svg
                  style={{ color: accentColor }}
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <span>Agent Token Usage</span>
            </div>
            <span
              style={{
                backgroundColor: `${accentColor}16`,
                borderColor: `${accentColor}40`,
                color: accentColor,
              }}
              className="text-[9px] font-mono px-1.5 py-0.5 rounded border"
            >
              Telemetry
            </span>
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* 1. Original Default Trigger Button inside Sidebar Footer */}
      <button
        ref={triggerRef}
        type="button"
        onMouseEnter={() => boltIconRef.current?.startAnimation()}
        onMouseLeave={() => boltIconRef.current?.stopAnimation()}
        onClick={() => {
          if (!isOpen && !isMobile) {
            updatePosition();
          }
          setIsOpen(!isOpen);
        }}
        style={
          isDark
            ? {
                backgroundColor: isOpen ? `${accentColor}26` : `${accentColor}14`,
                borderColor: isOpen ? `${accentColor}70` : `${accentColor}38`,
                boxShadow: isOpen ? `0 0 14px ${accentColor}28` : undefined,
              }
            : {
                borderColor: `${accentColor}35`,
              }
        }
        className={`w-full flex items-center justify-between p-2 rounded-xl transition-all duration-200 cursor-pointer select-none group border ${
          isDark
            ? "hover:brightness-125 text-zinc-100"
            : "bg-white/60 hover:bg-white/90 text-purple-950"
        }`}
        title="Account & Settings"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {/* Animated Bolt Icon badge */}
          <div className="relative shrink-0">
            <div
              style={{
                backgroundColor: `${accentColor}18`,
                borderColor: `${accentColor}35`,
                boxShadow: `0 0 10px ${accentColor}25`,
              }}
              className="w-7 h-7 rounded-lg flex items-center justify-center shadow-sm transition-transform duration-300 group-hover:scale-105 border"
            >
              <BoltIcon
                ref={boltIconRef}
                size={18}
                duration={1}
                color={accentColor}
              />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 border border-[#0e071d]" />
          </div>

          <div className="flex flex-col text-left truncate">
            <span className="text-xs font-semibold leading-tight truncate">Account & Settings</span>
            <span className="text-[10px] opacity-60 leading-tight">Preferences & Config</span>
          </div>
        </div>

        {/* Chevron Icon (Rotates 180deg when open) */}
        <div className={`shrink-0 transition-transform duration-200 opacity-60 group-hover:opacity-100 ${isOpen ? "rotate-180" : ""}`}>
          <ChevronDownIcon size={16} duration={0.6} />
        </div>
      </button>

      {/* 2A. Mobile Bottom Sheet Drawer (< 768px) */}
      {mounted && isMobile && (
        <MobileDrawer
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          title="Account & Settings"
          subtitle="Manage profile, AI behavior & telemetry"
          isDark={isDark}
          accentColor={accentColor}
        >
          <div className="p-2">{dropdownMenuContent}</div>
        </MobileDrawer>
      )}

      {/* 2B. Desktop Portalled Popover Dropdown (>= 768px) */}
      {mounted && !isMobile && isOpen && coords &&
        createPortal(
          <div
            ref={dropdownRef}
            style={{
              position: "fixed",
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              width: `${coords.width}px`,
              transform: "translateY(-100%)",
              transformOrigin: "bottom left",
              zIndex: 999999,
              borderColor: isDark ? `${accentColor}40` : undefined,
              boxShadow: isDark
                ? `0 24px 60px rgba(0,0,0,0.85), 0 0 30px ${accentColor}25`
                : "0 24px 60px rgba(85,45,145,0.2)",
              background: isDark
                ? `linear-gradient(180deg, ${accentColor}14 0%, rgba(12, 14, 22, 0.96) 140px)`
                : undefined,
            }}
            className={`rounded-2xl overflow-hidden shadow-2xl border origin-bottom-left animate-in fade-in-0 zoom-in-95 duration-200 ease-out p-1.5 ${
              isDark
                ? "bg-[#0c0e16]/95 text-white backdrop-blur-2xl"
                : "bg-white/95 border-purple-200 text-purple-950 backdrop-blur-2xl"
            }`}
          >
            {dropdownMenuContent}
          </div>,
          document.body
        )}

      {/* 3. Fallback User Profile Modal if not controlled by parent */}
      {!onOpenProfile && (
        <AccountSettingsModal
          isOpen={isAccountModalOpen}
          onClose={() => setIsAccountModalOpen(false)}
          isDark={isDark}
          accentColor={accentColor}
          onProfileUpdated={(updated) => setProfile(updated)}
        />
      )}
    </>
  );
}
