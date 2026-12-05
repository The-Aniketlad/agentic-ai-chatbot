"use client";

import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {
  CheckmarkCircle01Icon,
  type CheckmarkCircle01IconHandle,
} from "@animateicons/react/huge";
import { UserAvatar, AvatarType } from "./user-avatar";
import { AstraAvatarExpression } from "./astra-avatar";
import { ColorPicker } from "./color-picker";

export interface UserProfileData {
  name: string;
  email: string;
  role: "DEVELOPER" | "PRO" | "ADMIN" | "MEMBER";
  plan: "Free Plan • v2.0" | "Pro Tier • v2.0";
  avatarType: AvatarType;
  avatarPhoto?: string;
  nubooExpression: AstraAvatarExpression;
  nubooColor?: string;
}

export const DEFAULT_USER_PROFILE: UserProfileData = {
  name: "Aniket Lad",
  email: "aniket.lad@agentic.ai",
  role: "DEVELOPER",
  plan: "Free Plan • v2.0",
  avatarType: "initials",
  nubooExpression: "intro-face",
  nubooColor: "#a855f7",
};

interface AccountSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBack?: () => void;
  onSavedSuccess?: (message: string) => void;
  isDark: boolean;
  accentColor?: string;
  onProfileUpdated?: (profile: UserProfileData) => void;
}

export function AccountSettingsModal({
  isOpen,
  onClose,
  onBack,
  onSavedSuccess,
  isDark,
  accentColor = "#a855f7",
  onProfileUpdated,
}: AccountSettingsModalProps) {
  const [mounted, setMounted] = useState(false);
  const [profile, setProfile] = useState<UserProfileData>(DEFAULT_USER_PROFILE);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const bannerIconRef = useRef<CheckmarkCircle01IconHandle>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Hydrate profile from localStorage on open
  useEffect(() => {
    if (isOpen) {
      setSavedSuccess(false);
      try {
        const storedProfile = localStorage.getItem("astra_user_profile");
        if (storedProfile) {
          setProfile({ ...DEFAULT_USER_PROFILE, ...JSON.parse(storedProfile) });
        }
      } catch (err) {
        console.error("Error loading user profile", err);
      }
    }
  }, [isOpen]);

  useEffect(() => {
    if (savedSuccess) {
      bannerIconRef.current?.startAnimation();
    }
  }, [savedSuccess]);

  // Escape key listener
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Handle Photo Upload
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("Photo size should be less than 2MB");
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        setProfile((prev) => ({
          ...prev,
          avatarType: "photo",
          avatarPhoto: base64,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Save changes
  const handleSaveAll = () => {
    try {
      localStorage.setItem("astra_user_profile", JSON.stringify(profile));
      window.dispatchEvent(new CustomEvent("astra_profile_updated", { detail: profile }));

      if (onProfileUpdated) {
        onProfileUpdated(profile);
      }

      if (onBack && onSavedSuccess) {
        onSavedSuccess("Success — Your profile changes have been saved & applied!");
        onBack();
        return;
      }

      setSavedSuccess(true);
      setTimeout(() => {
        setSavedSuccess(false);
        onClose();
      }, 1500);
    } catch (err) {
      console.error("Error saving profile", err);
    }
  };

  if (!mounted || !isOpen) return null;

  return createPortal(
    <>
      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes profileBannerDrop {
            0% {
              opacity: 0;
              transform: translateY(-60px) scale(0.95);
            }
            65% {
              transform: translateY(6px) scale(1.02);
            }
            100% {
              opacity: 1;
              transform: translateY(0) scale(1);
            }
          }
          .astra-profile-banner-drop {
            animation: profileBannerDrop 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          }
        `
      }} />

      {/* Top Center Dropdown Banner (Independent of modal, exactly in screen center) */}
      {savedSuccess && (
        <div
          role="alert"
          onMouseEnter={() => bannerIconRef.current?.startAnimation()}
          onMouseLeave={() => bannerIconRef.current?.stopAnimation()}
          className="fixed top-6 z-[1000005] pointer-events-auto astra-profile-banner-drop flex items-center gap-3 px-5 py-3 rounded-2xl border-l-4 shadow-2xl backdrop-blur-2xl border border-emerald-500/30"
          style={{
            position: "fixed",
            top: "24px",
            left: "0",
            right: "0",
            marginLeft: "auto",
            marginRight: "auto",
            width: "fit-content",
            maxWidth: "calc(100vw - 32px)",
            background: isDark ? "rgba(10, 24, 18, 0.95)" : "rgba(255, 255, 255, 0.98)",
            borderLeftColor: "#10b981",
            color: isDark ? "#a7f3d0" : "#065f46",
            boxShadow: isDark
              ? "0 20px 50px rgba(0, 0, 0, 0.85), 0 0 30px rgba(16, 185, 129, 0.35)"
              : "0 20px 50px rgba(16, 185, 129, 0.25)",
          }}
        >
          <div className="w-7 h-7 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center shrink-0">
            <CheckmarkCircle01Icon
              ref={bannerIconRef}
              size={18}
              className="text-emerald-400 shrink-0"
            />
          </div>
          <div className="text-xs sm:text-sm font-semibold tracking-wide select-none whitespace-nowrap">
            Success — Your changes have been saved & applied!
          </div>
        </div>
      )}

      <div
        className="fixed inset-0 z-[999999] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200"
        onClick={() => (onBack ? onBack() : onClose())}
      >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full sm:max-w-xl max-h-[84dvh] sm:max-h-[88dvh] rounded-t-[26px] sm:rounded-2xl border-t border-x sm:border shadow-2xl flex flex-col overflow-hidden transition-all duration-300 animate-in slide-in-from-bottom sm:zoom-in-95 ${
          isDark
            ? "bg-[#110920] border-purple-500/25 text-purple-100 shadow-[0_25px_60px_rgba(0,0,0,0.85)]"
            : "bg-white border-purple-200 text-purple-950 shadow-[0_25px_60px_rgba(85,45,145,0.2)]"
        }`}
      >
        {/* Mobile Top Drag Pill Indicator */}
        <div className="sm:hidden w-full pt-2.5 pb-1 flex items-center justify-center shrink-0">
          <div className={`w-10 h-1 rounded-full ${isDark ? "bg-purple-400/35" : "bg-purple-300"}`} />
        </div>

        {/* Modal Top Header */}
        <div
          className={`px-4 py-3 sm:px-6 sm:py-4 flex items-center justify-between border-b shrink-0 ${
            isDark ? "border-purple-500/20 bg-purple-950/20" : "border-purple-100 bg-purple-50/40"
          }`}
        >
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="min-w-[36px] min-h-[36px] sm:min-w-0 sm:min-h-0 p-1.5 rounded-xl border border-purple-500/25 bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 transition flex items-center justify-center shrink-0 cursor-pointer"
                title="Back to Account & Settings"
                aria-label="Back to Account & Settings"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M15 19l-7-7 7-7" />
                </svg>
              </button>
            )}
            <div
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center border shadow-sm shrink-0"
              style={{
                backgroundColor: `${accentColor}18`,
                borderColor: `${accentColor}40`,
                color: accentColor,
              }}
            >
              <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold tracking-tight truncate">Profile & Identity</h2>
              <p className="text-[11px] sm:text-xs opacity-60 truncate">Customize display name, role & 3D Nuboo</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-w-[38px] min-h-[38px] sm:min-w-0 sm:min-h-0 p-2 rounded-xl opacity-70 hover:opacity-100 hover:bg-white/10 transition-colors flex items-center justify-center shrink-0 cursor-pointer"
            title="Close dialog (Esc)"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Modal Body (Scrollable clean content) */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
          {/* 3-Way Avatar Style Selector */}
          <div
            className={`p-3 sm:p-4 rounded-2xl border space-y-3 sm:space-y-4 ${
              isDark ? "bg-purple-950/20 border-purple-500/20" : "bg-purple-50/50 border-purple-100"
            }`}
          >
            <div className="flex items-center justify-between">
              <label className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider opacity-70">
                Avatar Style
              </label>
              <span className="text-[10px] font-mono text-purple-400 font-bold uppercase">
                Active: {profile.avatarType}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {/* Option 1: Initials Letter */}
              <button
                type="button"
                onClick={() => setProfile((p) => ({ ...p, avatarType: "initials" }))}
                className={`p-2 sm:p-3 rounded-xl border flex flex-col items-center text-center gap-1.5 sm:gap-2.5 transition-all cursor-pointer ${
                  profile.avatarType === "initials"
                    ? "ring-2 ring-purple-500 bg-purple-500/10 border-purple-500/50 shadow-md"
                    : "opacity-75 hover:opacity-100 hover:bg-white/5 border-purple-500/20"
                }`}
              >
                <UserAvatar type="initials" name={profile.name} size={36} accentColor={accentColor} />
                <div className="min-w-0 w-full">
                  <p className="text-[11px] sm:text-xs font-semibold truncate">Initials</p>
                  <p className="hidden sm:block text-[10px] opacity-60">Clean letter badge</p>
                </div>
              </button>

              {/* Option 2: Custom Photo Upload */}
              <button
                type="button"
                onClick={() => {
                  setProfile((p) => ({ ...p, avatarType: "photo" }));
                  if (!profile.avatarPhoto) {
                    fileInputRef.current?.click();
                  }
                }}
                className={`p-2 sm:p-3 rounded-xl border flex flex-col items-center text-center gap-1.5 sm:gap-2.5 transition-all relative cursor-pointer ${
                  profile.avatarType === "photo"
                    ? "ring-2 ring-purple-500 bg-purple-500/10 border-purple-500/50 shadow-md"
                    : "opacity-75 hover:opacity-100 hover:bg-white/5 border-purple-500/20"
                }`}
              >
                <UserAvatar
                  type="photo"
                  photoUrl={profile.avatarPhoto}
                  name={profile.name}
                  size={36}
                  accentColor={accentColor}
                />
                <div className="min-w-0 w-full">
                  <p className="text-[11px] sm:text-xs font-semibold truncate">Photo</p>
                  <p className="hidden sm:block text-[10px] opacity-60">
                    {profile.avatarPhoto ? "Custom image active" : "Select image file"}
                  </p>
                </div>
              </button>

              {/* Option 3: 3D Nuboo Living Avatar */}
              <button
                type="button"
                onClick={() => setProfile((p) => ({ ...p, avatarType: "nuboo-3d", nubooExpression: "intro-face" }))}
                className={`p-2 sm:p-3 rounded-xl border flex flex-col items-center text-center gap-1.5 sm:gap-2.5 transition-all cursor-pointer ${
                  profile.avatarType === "nuboo-3d"
                    ? "ring-2 ring-purple-500 bg-purple-500/15 border-purple-500/50 shadow-lg"
                    : "opacity-75 hover:opacity-100 hover:bg-white/5 border-purple-500/20"
                }`}
              >
                <UserAvatar
                  type="nuboo-3d"
                  size={36}
                  expression="intro-face"
                  bodyColor={profile.nubooColor || "#a855f7"}
                  accentColor={profile.nubooColor || accentColor}
                />
                <div className="min-w-0 w-full">
                  <div className="flex items-center gap-1 justify-center">
                    <p className="text-[11px] sm:text-xs font-semibold text-purple-400 truncate">3D Nuboo</p>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping shrink-0" />
                  </div>
                  <p className="hidden sm:block text-[10px] opacity-60">Living 3D animation</p>
                </div>
              </button>
            </div>

            {/* Photo Action Buttons */}
            {profile.avatarType === "photo" && (
              <div className="pt-2 flex items-center gap-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={handlePhotoUpload}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-medium bg-purple-600 hover:bg-purple-500 text-white shadow-sm transition"
                >
                  {profile.avatarPhoto ? "Change Photo" : "Upload Photo"}
                </button>
                {profile.avatarPhoto && (
                  <button
                    type="button"
                    onClick={() => setProfile((p) => ({ ...p, avatarPhoto: undefined }))}
                    className="px-3 py-1.5 rounded-xl text-xs font-medium bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 transition"
                  >
                    Remove Photo
                  </button>
                )}
              </div>
            )}

            {/* 3D Nuboo Customization: Expression Info + REUI Color Picker */}
            {profile.avatarType === "nuboo-3d" && (
              <div className="pt-3 space-y-3.5 border-t border-purple-500/15">
                <div className="flex items-center justify-between text-xs">
                  <span className="opacity-70 text-[11px] font-semibold">Resting Face Expression:</span>
                  <span className="font-mono text-[11px] text-purple-300 font-semibold px-2.5 py-0.5 rounded-lg bg-purple-500/20 border border-purple-500/30">
                    intro-face
                  </span>
                </div>

                {/* Personalized Body Color Picker (REUI Pattern from @reui/c-color-picker-3) */}
                <ColorPicker
                  value={profile.nubooColor || "#a855f7"}
                  onChange={(newColor) => setProfile((p) => ({ ...p, nubooColor: newColor }))}
                  label="Nuboo Body Color & Glow"
                  description="Choose from preset neon swatches or click the color box to pick any custom hex."
                  isDark={isDark}
                />
              </div>
            )}
          </div>

          {/* Name & Email Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold">Full Display Name</label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                className={`w-full px-3.5 py-2.5 rounded-xl text-base sm:text-xs border outline-none transition focus:ring-2 focus:ring-purple-500 ${
                  isDark ? "bg-purple-950/30 border-purple-500/20 text-white" : "bg-purple-50/50 border-purple-200"
                }`}
                placeholder="e.g. Aniket Lad"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold">Email / Account</label>
              <input
                type="email"
                value={profile.email}
                onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))}
                className={`w-full px-3.5 py-2.5 rounded-xl text-base sm:text-xs border outline-none transition focus:ring-2 focus:ring-purple-500 ${
                  isDark ? "bg-purple-950/30 border-purple-500/20 text-white" : "bg-purple-50/50 border-purple-200"
                }`}
                placeholder="e.g. aniket@agentic.ai"
              />
            </div>
          </div>

          {/* Role Badge Selector */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-semibold">User Role & Badge</label>
              <span className="hidden sm:inline text-[10px] opacity-60">Shown across the sidebar and dropdown card</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {(["DEVELOPER", "PRO", "ADMIN", "MEMBER"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setProfile((p) => ({ ...p, role: r }))}
                  className={`px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-mono font-bold tracking-wider border transition-all cursor-pointer ${
                    profile.role === r
                      ? "bg-purple-600 text-white border-purple-400 shadow-md ring-2 ring-purple-500/30"
                      : "opacity-60 hover:opacity-100 hover:bg-white/5 border-purple-500/20"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Sticky Bottom Footer */}
        <div
          className={`px-4 py-3 sm:px-6 sm:py-3.5 pb-safe border-t shrink-0 flex items-center justify-between ${
            isDark ? "border-purple-500/20 bg-purple-950/30" : "border-purple-100 bg-purple-50/50"
          }`}
        >
          <div>
            {savedSuccess && (
              <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5 animate-in fade-in">
                <span>✓</span> Profile updated successfully!
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => (onBack ? onBack() : onClose())}
              disabled={savedSuccess}
              className="px-4 py-2 rounded-xl text-xs font-semibold opacity-70 hover:opacity-100 hover:bg-white/10 transition disabled:opacity-40 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveAll}
              disabled={savedSuccess}
              className="px-5 py-2 rounded-xl text-xs font-bold text-white shadow-lg transition-all hover:scale-[1.02] disabled:opacity-75 disabled:pointer-events-none flex items-center gap-2"
              style={{
                background: `linear-gradient(135deg, ${accentColor}, #ec4899)`,
                boxShadow: `0 4px 15px ${accentColor}40`,
              }}
            >
              {savedSuccess ? (
                <>
                  <span>✓</span>
                  <span>Saved!</span>
                </>
              ) : (
                "Save Changes"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
    </>,
    document.body
  );
}
