"use client";

import React from "react";
import { AstraAvatar, AstraAvatarExpression } from "./astra-avatar";

export type AvatarType = "nuboo-3d" | "photo" | "initials";

export interface UserAvatarProps {
  type?: AvatarType;
  photoUrl?: string;
  name?: string;
  size?: number;
  expression?: AstraAvatarExpression;
  bodyColor?: string;
  accentColor?: string;
  className?: string;
  showStatusDot?: boolean;
}

export function UserAvatar({
  type = "initials",
  photoUrl,
  name = "Aniket Lad",
  size = 32,
  expression = "intro-face",
  bodyColor,
  accentColor = "#a855f7",
  className = "",
  showStatusDot = false,
}: UserAvatarProps) {
  const initial = (name || "A").trim().charAt(0).toUpperCase() || "A";
  const effectiveColor = bodyColor || accentColor || "#a855f7";

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={{ width: size, height: size }}
    >
      {/* 1. 3D Nuboo Animated Avatar */}
      {type === "nuboo-3d" && (
        <div
          className="w-full h-full rounded-xl overflow-hidden flex items-center justify-center border transition-all duration-300"
          style={{
            backgroundColor: `${effectiveColor}18`,
            borderColor: `${effectiveColor}35`,
            boxShadow: `0 2px 10px ${effectiveColor}25`,
          }}
        >
          <AstraAvatar
            size={Math.round(size * 0.88)}
            expression={expression}
            bodyColor={effectiveColor}
          />
        </div>
      )}

      {/* 2. Custom Photo Upload */}
      {type === "photo" && photoUrl && (
        <div
          className="w-full h-full rounded-xl overflow-hidden border transition-all duration-300 shadow-md"
          style={{
            borderColor: `${accentColor}40`,
            boxShadow: `0 2px 10px ${accentColor}25`,
          }}
        >
          <img
            src={photoUrl}
            alt={name}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        </div>
      )}

      {/* 3. Initials Avatar (Default / Fallback) */}
      {(type === "initials" || (type === "photo" && !photoUrl)) && (
        <div
          className="w-full h-full rounded-xl flex items-center justify-center text-white font-bold uppercase transition-all duration-300 shadow-md border"
          style={{
            background: `linear-gradient(135deg, ${accentColor}, ${accentColor}cc)`,
            borderColor: `${accentColor}50`,
            boxShadow: `0 2px 12px ${accentColor}35`,
            fontSize: `${Math.max(11, Math.round(size * 0.42))}px`,
          }}
        >
          {initial}
        </div>
      )}

      {/* Optional Online Active Dot */}
      {showStatusDot && (
        <span
          className="absolute -bottom-0.5 -right-0.5 rounded-full bg-emerald-400 border-2 border-[#0e071d] shadow-sm animate-pulse"
          style={{
            width: Math.max(7, Math.round(size * 0.26)),
            height: Math.max(7, Math.round(size * 0.26)),
          }}
        />
      )}
    </div>
  );
}
