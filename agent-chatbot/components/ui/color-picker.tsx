"use client";

import React, { useRef } from "react";

export interface ColorPickerProps {
  value: string;
  onChange: (hex: string) => void;
  label?: string;
  description?: string;
  isDark?: boolean;
  className?: string;
}

export const AVATAR_COLOR_PRESETS = [
  { name: "Royal Purple", hex: "#a855f7" },
  { name: "Electric Blue", hex: "#3b82f6" },
  { name: "Emerald Neon", hex: "#10b981" },
  { name: "Sunset Orange", hex: "#f97316" },
  { name: "Rose Quartz", hex: "#ec4899" },
  { name: "Cyber Violet", hex: "#8b5cf6" },
  { name: "Golden Amber", hex: "#f59e0b" },
  { name: "Cyan Aqua", hex: "#06b6d4" },
  { name: "Ruby Red", hex: "#ef4444" },
  { name: "Stealth Slate", hex: "#475569" },
];

export function ColorPicker({
  value = "#a855f7",
  onChange,
  label = "Nuboo Body Color",
  description,
  isDark = true,
  className = "",
}: ColorPickerProps) {
  const nativeInputRef = useRef<HTMLInputElement>(null);

  const handleHexChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let inputVal = e.target.value.trim();
    if (!inputVal.startsWith("#")) {
      inputVal = `#${inputVal}`;
    }
    onChange(inputVal);
  };

  return (
    <div className={`space-y-2.5 ${className}`}>
      {/* Label and preview tag */}
      <div className="flex items-center justify-between">
        <label className="text-[11px] font-semibold opacity-75 uppercase tracking-wider">
          {label}
        </label>
        <span
          className="text-[10px] font-mono px-2 py-0.5 rounded-md font-bold tracking-wider border shadow-sm"
          style={{
            borderColor: `${value}45`,
            color: value,
            backgroundColor: `${value}18`,
          }}
        >
          {value.toUpperCase()}
        </span>
      </div>

      {/* Main Color Picker Bar (REUI Pattern: Swatch Button + Hex Input) */}
      <div
        className={`flex items-center gap-2.5 p-1.5 rounded-xl border transition-all ${
          isDark
            ? "bg-[#150a29]/80 border-purple-500/25 focus-within:border-purple-500/50"
            : "bg-white/80 border-purple-200 focus-within:border-purple-400"
        }`}
      >
        {/* Hidden Native Color Input Triggered via Swatch Button */}
        <input
          ref={nativeInputRef}
          type="color"
          value={value.startsWith("#") && value.length === 7 ? value : "#a855f7"}
          onChange={(e) => onChange(e.target.value)}
          className="sr-only"
          aria-label="Color input"
        />

        {/* Clickable Swatch Preview Button */}
        <button
          type="button"
          onClick={() => nativeInputRef.current?.click()}
          className="relative w-8 h-8 rounded-lg shrink-0 border-2 shadow-sm transition-transform hover:scale-105 active:scale-95 cursor-pointer group"
          style={{
            backgroundColor: value,
            borderColor: "rgba(255,255,255,0.3)",
            boxShadow: `0 0 10px ${value}40`,
          }}
          title="Click to open color palette picker"
        >
          <span className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white text-[10px]">
            🎨
          </span>
        </button>

        {/* Hex Text Input */}
        <div className="flex-1 min-w-0">
          <input
            type="text"
            value={value}
            onChange={handleHexChange}
            placeholder="#A855F7"
            maxLength={7}
            className={`w-full bg-transparent text-xs font-mono font-semibold uppercase tracking-wider outline-none ${
              isDark ? "text-purple-100 placeholder-purple-400/40" : "text-purple-950 placeholder-purple-300"
            }`}
          />
        </div>

        {/* Reset / Standard Purple pill */}
        <button
          type="button"
          onClick={() => onChange("#a855f7")}
          className="text-[10px] font-mono px-2 py-1 rounded-lg opacity-60 hover:opacity-100 hover:bg-white/10 transition"
          title="Reset to default Astra Purple"
        >
          Reset
        </button>
      </div>

      {/* Quick Color Palette Swatches */}
      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
        {AVATAR_COLOR_PRESETS.map((preset) => {
          const isSelected = value.toLowerCase() === preset.hex.toLowerCase();
          return (
            <button
              key={preset.hex}
              type="button"
              onClick={() => onChange(preset.hex)}
              className={`w-5 h-5 rounded-md border transition-all duration-150 hover:scale-125 cursor-pointer ${
                isSelected ? "ring-2 ring-white scale-110 shadow-md" : "opacity-80 hover:opacity-100"
              }`}
              style={{
                backgroundColor: preset.hex,
                borderColor: isSelected ? "#ffffff" : "rgba(255,255,255,0.2)",
                boxShadow: isSelected ? `0 0 8px ${preset.hex}` : undefined,
              }}
              title={preset.name}
            />
          );
        })}
      </div>

      {description && (
        <p className="text-[10px] opacity-60 leading-relaxed">{description}</p>
      )}
    </div>
  );
}
