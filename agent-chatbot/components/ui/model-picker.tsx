"use client";

import { useState, useRef, useEffect, ReactNode } from "react";
import { createPortal } from "react-dom";
import { ChevronDownIcon, type ChevronDownIconHandle } from "@animateicons/react/lucide";
import { Openai, Ollama, Openrouter, Deepseek, Groq } from "@thesvg/react";
import { FallbackModelGlassIcon } from "@thesvg/ui-react";
import { MobileDrawer, useIsMobile } from "./mobile-drawer";

export type ModelOption = {
  id: string;
  name: string;
  description: string;
  badge: string;
  speed: "Fast" | "Balanced" | "Deep";
};

export type ProviderOption = {
  id: "groq" | "openrouter" | "auto" | "custom";
  name: string;
  tagline: string;
  badge: string;
  icon: (props: { className?: string }) => ReactNode;
  models: ModelOption[];
};

// 1. Official Groq Icon (@thesvg/react)
export function GroqIcon({ className = "w-4 h-4" }: { className?: string }) {
  return <Groq className={`${className} rounded-[4px]`} />;
}

// 2. Official OpenRouter Icon (@thesvg/react)
export function OpenRouterIcon({ className = "w-4 h-4" }: { className?: string }) {
  return <Openrouter variant="mono" className={className} />;
}

// 3. Fail-Safe Cascade Icon (@thesvg/ui-react glass fallback model icon)
export function CascadeIcon({ className = "w-4 h-4" }: { className?: string }) {
  return <FallbackModelGlassIcon size={18} className={className} />;
}

// Per-model crisp icon resolver for both Desktop (ModelPicker) & Mobile (MobileModelDropdown)
export function ModelIcon({
  modelId,
  isDark = true,
  accentColor = "#a855f7",
  className = "w-4 h-4",
  boxed = false,
}: {
  modelId: string;
  isDark?: boolean;
  accentColor?: string;
  className?: string;
  boxed?: boolean;
}) {
  const monoColor = isDark ? "text-white" : "text-zinc-900";

  let iconNode: ReactNode;
  if (modelId === "openai/gpt-oss-20b") {
    iconNode = <Openai className={`${className} ${monoColor}`} />;
  } else if (
    modelId === "llama-3.3-70b-versatile" ||
    modelId === "llama-3.1-8b-instant" ||
    modelId === "meta-llama/llama-3.3-70b-instruct:free"
  ) {
    iconNode = <Ollama variant="mono" className={`${className} ${monoColor}`} />;
  } else if (modelId === "openrouter/free") {
    iconNode = <Openrouter variant="mono" className={`${className} ${monoColor}`} />;
  } else if (modelId === "deepseek/deepseek-r1:free") {
    iconNode = <Deepseek className={className} />;
  } else if (modelId === "auto-cascade") {
    iconNode = (
      <span style={{ color: accentColor }} className="inline-flex items-center justify-center">
        <FallbackModelGlassIcon size={16} className={className} />
      </span>
    );
  } else if (modelId === "custom-agent") {
    iconNode = <CustomAgentIcon className={className} />;
  } else {
    iconNode = <GroqIcon className={className} />;
  }

  if (!boxed) {
    return <span className="inline-flex items-center justify-center shrink-0">{iconNode}</span>;
  }

  return (
    <span
      className={`w-6 h-6 rounded-lg inline-flex items-center justify-center shrink-0 border ${
        isDark
          ? "bg-white/[0.06] border-white/10"
          : "bg-black/[0.04] border-black/10"
      }`}
    >
      {iconNode}
    </span>
  );
}

// 4. Custom Autonomous Agent Icon (Emerald glow emblem)
export function CustomAgentIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="32" height="32" rx="8" fill="#10B981" fillOpacity="0.18" />
      <path
        d="M16 6L23 9.5V16C23 20.5 19.5 24.5 16 26C12.5 24.5 9 20.5 9 16V9.5L16 6Z"
        stroke="#10B981"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="14" r="2.5" fill="#10B981" />
      <path d="M13 19C13 17.5 14.3 16.5 16 16.5C17.7 16.5 19 17.5 19 19" stroke="#10B981" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export const PROVIDERS_CONFIG: ProviderOption[] = [
  {
    id: "groq",
    name: "Groq LPU",
    tagline: "Ultra-fast hardware inference (0.2s latency)",
    badge: "Hardware LPU",
    icon: GroqIcon,
    models: [
      {
        id: "openai/gpt-oss-20b",
        name: "GPT-OSS 20B",
        description: "Default ultra-fast general purpose intelligence",
        badge: "⚡ Fast",
        speed: "Fast",
      },
      {
        id: "llama-3.3-70b-versatile",
        name: "Llama 3.3 70B",
        description: "Heavy reasoning, coding & complex agentic tool use",
        badge: "🧠 Deep",
        speed: "Deep",
      },
      {
        id: "llama-3.1-8b-instant",
        name: "Llama 3.1 8B",
        description: "Instant sub-second conversational responses",
        badge: "⚡ Instant",
        speed: "Fast",
      },
    ],
  },
  {
    id: "openrouter",
    name: "OpenRouter",
    tagline: "Global unified API gateway & free tier models",
    badge: "Free Gateway",
    icon: OpenRouterIcon,
    models: [
      {
        id: "openrouter/free",
        name: "OpenRouter Free Auto",
        description: "Dynamically routes to best available free model",
        badge: "🌐 Smart",
        speed: "Balanced",
      },
      {
        id: "deepseek/deepseek-r1:free",
        name: "DeepSeek R1 (Free)",
        description: "Open-weights reasoning model with chain-of-thought",
        badge: "🧠 Think",
        speed: "Deep",
      },
      {
        id: "meta-llama/llama-3.3-70b-instruct:free",
        name: "Llama 3.3 70B (Free)",
        description: "High-capability instruction model on free cluster",
        badge: "✨ 70B",
        speed: "Balanced",
      },
    ],
  },
  {
    id: "auto",
    name: "Auto Cascade",
    tagline: "Automated failover: Groq ➔ OpenRouter ➔ Ollama",
    badge: "Fail-Safe",
    icon: CascadeIcon,
    models: [
      {
        id: "auto-cascade",
        name: "Fail-Safe Cascade",
        description: "Prioritizes Groq speed with automatic fallback if rate-limited",
        badge: "🛡️ Auto",
        speed: "Fast",
      },
    ],
  },
];

export const CUSTOM_AGENT_PROVIDER: ProviderOption = {
  id: "custom",
  name: "Custom Agent",
  tagline: "Dedicated private endpoint & custom specialist",
  badge: "Private BYOK",
  icon: CustomAgentIcon,
  models: [
    {
      id: "custom-agent",
      name: "Custom Agent",
      description: "Autonomous execution powered by your private API key",
      badge: "🛡️ Private",
      speed: "Deep",
    },
  ],
};

type ModelPickerProps = {
  selectedProvider: "groq" | "openrouter" | "auto" | "custom";
  selectedModel: string;
  onSelect: (provider: "groq" | "openrouter" | "auto" | "custom", modelId: string) => void;
  isDark: boolean;
  hasCustomAgentKey?: boolean;
  accentColor?: string;
};

export function ModelPicker({
  selectedProvider,
  selectedModel,
  onSelect,
  isDark,
  hasCustomAgentKey,
  accentColor = "#a855f7",
}: ModelPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const isMobile = useIsMobile();
  const [activeTab, setActiveTab] = useState<"groq" | "openrouter" | "auto" | "custom">(selectedProvider);
  const [searchQuery, setSearchQuery] = useState("");
  const [internalHasKey, setInternalHasKey] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const chevronRef = useRef<ChevronDownIconHandle>(null);

  // Sync internal check with localStorage on open or mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("astra_custom_agent_key");
      setInternalHasKey(Boolean(stored && stored.trim()));
    }
  }, [hasCustomAgentKey, isOpen]);

  const showCustom = hasCustomAgentKey ?? internalHasKey;
  const availableProviders = showCustom
    ? [...PROVIDERS_CONFIG, CUSTOM_AGENT_PROVIDER]
    : PROVIDERS_CONFIG;

  const [coords, setCoords] = useState<{
    top: number;
    left: number;
    width: number;
    openUpwards: boolean;
  }>({
    top: 0,
    left: 0,
    width: 380,
    openUpwards: true,
  });

  // Client mount flag for safe Portal rendering
  useEffect(() => {
    setMounted(true);
  }, []);

  // Sync tab with external provider changes
  useEffect(() => {
    setActiveTab(selectedProvider);
  }, [selectedProvider]);

  // Compute position relative to trigger button to open UPWARDS without container clipping
  const updatePosition = () => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const panelWidth = Math.min(380, window.innerWidth - 24);
    // Align left with button, clamping to stay within viewport
    const left = Math.max(12, Math.min(rect.left, window.innerWidth - panelWidth - 12));

    // Prefer opening upwards above prompt bar unless near top of viewport
    const openUpwards = rect.top >= 250;

    setCoords({
      top: openUpwards ? rect.top - 8 : rect.bottom + 8,
      left,
      width: panelWidth,
      openUpwards,
    });
  };

  useEffect(() => {
    if (isOpen) {
      updatePosition();
      window.addEventListener("scroll", updatePosition, true);
      window.addEventListener("resize", updatePosition);
      return () => {
        window.removeEventListener("scroll", updatePosition, true);
        window.removeEventListener("resize", updatePosition);
      };
    }
  }, [isOpen]);

  // Close on click outside (works across portal)
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (
        buttonRef.current &&
        !buttonRef.current.contains(target) &&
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

  // Close on Escape key
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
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

  // Find active provider and active model details
  const currentProviderObj = availableProviders.find((p) => p.id === selectedProvider) || availableProviders[0];
  const currentModelObj =
    currentProviderObj.models.find((m) => m.id === selectedModel) || currentProviderObj.models[0];

  const activeProviderTabObj = availableProviders.find((p) => p.id === activeTab) || availableProviders[0];

  // Filter models based on search query
  const filteredModels = searchQuery.trim()
    ? availableProviders.flatMap((p) =>
        p.models
          .filter(
            (m) =>
              m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
              m.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
              p.name.toLowerCase().includes(searchQuery.toLowerCase())
          )
          .map((m) => ({ ...m, providerId: p.id, providerName: p.name }))
      )
    : activeProviderTabObj.models.map((m) => ({
        ...m,
        providerId: activeProviderTabObj.id,
        providerName: activeProviderTabObj.name,
      }));

  const pickerInnerContent = (
    <>
      {/* Top Search Bar */}
      <div
        style={
          isDark
            ? { borderColor: `${accentColor}26`, backgroundColor: `${accentColor}0e` }
            : { borderColor: `${accentColor}22`, backgroundColor: `${accentColor}08` }
        }
        className="flex items-center gap-2 px-3 py-2.5 md:py-2 border-b"
      >
        <svg
          style={{ color: accentColor }}
          className="w-4 h-4 md:w-3.5 md:h-3.5 shrink-0"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
        <input
          type="text"
          placeholder="Search agent models..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-transparent text-base md:text-xs outline-none placeholder:text-gray-400"
          autoFocus={!isMobile}
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="text-xs opacity-60 hover:opacity-100 cursor-pointer p-1"
          >
            ✕
          </button>
        )}
      </div>

      {/* Horizontal Provider Pills on Mobile */}
      {!searchQuery && isMobile && (
        <div
          style={
            isDark
              ? { borderColor: `${accentColor}26`, backgroundColor: `${accentColor}10` }
              : { borderColor: `${accentColor}22`, backgroundColor: `${accentColor}08` }
          }
          className="flex items-center gap-1.5 px-3 py-2 border-b overflow-x-auto no-scrollbar"
        >
          {availableProviders.map((provider) => {
            const Icon = provider.icon;
            const isActive = activeTab === provider.id;
            const isCustom = provider.id === "custom";
            return (
              <button
                key={provider.id}
                type="button"
                onClick={() => setActiveTab(provider.id)}
                style={
                  isActive && !isCustom
                    ? isDark
                      ? {
                          backgroundColor: `${accentColor}28`,
                          borderColor: `${accentColor}70`,
                        }
                      : {
                          backgroundColor: "#ffffff",
                          borderColor: `${accentColor}65`,
                          color: accentColor,
                        }
                    : undefined
                }
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-all cursor-pointer border ${
                  isActive
                    ? isCustom
                      ? isDark
                        ? "bg-emerald-600/30 text-emerald-200 border-emerald-500/40 shadow-sm"
                        : "bg-emerald-50 text-emerald-950 border-emerald-300 shadow-sm font-semibold"
                      : isDark
                      ? "text-white shadow-sm"
                      : "shadow-sm font-semibold"
                    : isDark
                    ? "border-transparent bg-white/5 text-zinc-300/80 hover:text-white"
                    : "border-transparent bg-black/[0.04] text-slate-700"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{provider.name}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Desktop Two-Column / Mobile Single-Column Model List */}
      <div className={isMobile ? "flex flex-col max-h-[52dvh]" : "flex h-56"}>
        {/* Desktop Left Rail: Providers */}
        {!searchQuery && !isMobile && (
          <div
            style={
              isDark
                ? { borderColor: `${accentColor}26`, backgroundColor: `${accentColor}0c` }
                : { borderColor: `${accentColor}22`, backgroundColor: `${accentColor}08` }
            }
            className="w-28 sm:w-32 flex flex-col p-1.5 gap-1 border-r shrink-0 overflow-y-auto"
          >
            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-1 opacity-50">
              Providers
            </span>
            {availableProviders.map((provider) => {
              const Icon = provider.icon;
              const isActive = activeTab === provider.id;
              const isCustom = provider.id === "custom";
              return (
                <button
                  key={provider.id}
                  type="button"
                  onClick={() => setActiveTab(provider.id)}
                  style={
                    isActive && !isCustom
                      ? isDark
                        ? {
                            backgroundColor: `${accentColor}28`,
                            borderColor: `${accentColor}70`,
                          }
                        : {
                            backgroundColor: "#ffffff",
                            borderColor: `${accentColor}55`,
                            color: accentColor,
                          }
                      : undefined
                  }
                  className={`flex items-center gap-2 px-2 py-2 rounded-xl text-left text-xs font-medium transition-all cursor-pointer border ${
                    isActive
                      ? isCustom
                        ? isDark
                          ? "bg-emerald-600/30 text-emerald-200 border-emerald-500/40 shadow-sm"
                          : "bg-emerald-50 text-emerald-950 border-emerald-300 shadow-sm font-semibold"
                        : isDark
                        ? "text-white shadow-sm"
                        : "shadow-sm font-semibold"
                      : isCustom
                      ? isDark
                        ? "border-transparent text-emerald-400/80 hover:bg-emerald-500/10 hover:text-emerald-300"
                        : "border-transparent text-emerald-700 hover:bg-emerald-50/70 hover:text-emerald-900"
                      : isDark
                      ? "border-transparent text-zinc-300/75 hover:bg-white/5 hover:text-white"
                      : "border-transparent text-slate-700 hover:bg-white/60 hover:text-slate-950"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <div className="truncate">{provider.name}</div>
                </button>
              );
            })}
          </div>
        )}

        {/* Model List */}
        <div className="flex-1 p-2.5 md:p-2 overflow-y-auto flex flex-col gap-1.5">
          <div className="px-1.5 py-0.5 flex items-center justify-between">
            <span className="text-[11px] font-semibold opacity-70">
              {searchQuery ? `Results (${filteredModels.length})` : activeProviderTabObj.tagline}
            </span>
          </div>

          {filteredModels.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-36 text-center text-xs opacity-60">
              <p>No models match your search.</p>
            </div>
          ) : (
            filteredModels.map((model) => {
              const isSelected =
                selectedModel === model.id && selectedProvider === model.providerId;
              const isCustom = model.providerId === "custom";
              return (
                <div
                  key={`${model.providerId}-${model.id}`}
                  onClick={() => {
                    onSelect(model.providerId as "groq" | "openrouter" | "auto" | "custom", model.id);
                    setIsOpen(false);
                  }}
                  style={
                    isSelected && !isCustom
                      ? isDark
                        ? {
                            backgroundColor: `${accentColor}26`,
                            borderColor: `${accentColor}70`,
                            boxShadow: `0 4px 16px ${accentColor}1e`,
                          }
                        : {
                            backgroundColor: `${accentColor}16`,
                            borderColor: `${accentColor}55`,
                          }
                      : undefined
                  }
                  className={`flex items-start justify-between p-3 md:p-2.5 rounded-xl cursor-pointer transition-all duration-150 border ${
                    isSelected
                      ? isCustom
                        ? isDark
                          ? "bg-emerald-600/25 border-emerald-400/50 shadow-md"
                          : "bg-emerald-100/70 border-emerald-300 shadow-sm"
                        : "shadow-sm"
                      : isDark
                      ? "border-transparent hover:bg-white/[0.06] hover:border-white/10"
                      : "border-transparent hover:bg-black/[0.04] hover:border-black/10"
                  }`}
                >
                  <div className="flex items-start gap-2.5 flex-1 pr-2 min-w-0">
                    <div className="pt-0.5">
                      <ModelIcon modelId={model.id} isDark={isDark} accentColor={accentColor} className="w-3.5 h-3.5" boxed />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                        <span className="text-xs font-semibold">{model.name}</span>
                        <span
                          style={
                            !isCustom
                              ? {
                                  backgroundColor: `${accentColor}20`,
                                  borderColor: `${accentColor}45`,
                                  color: accentColor,
                                }
                              : undefined
                          }
                          className={`text-[9px] px-1.5 py-0.5 rounded-full font-medium border ${
                            isCustom
                              ? isDark
                                ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                                : "bg-emerald-100 text-emerald-800 border-emerald-200"
                              : ""
                          }`}
                        >
                          {model.badge}
                        </span>
                      </div>
                      <p className="text-[11px] opacity-70 leading-relaxed line-clamp-2">
                        {model.description}
                      </p>
                    </div>
                  </div>

                  {/* Selected Checkmark */}
                  {isSelected && (
                    <div
                      style={!isCustom ? { color: accentColor } : undefined}
                      className={`shrink-0 pt-0.5 ${isCustom ? "text-emerald-400" : ""}`}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2.5"
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* 1. Trigger Pill Button in Prompt Bar */}
      <button
        ref={buttonRef}
        type="button"
        onMouseEnter={() => chevronRef.current?.startAnimation()}
        onMouseLeave={() => chevronRef.current?.stopAnimation()}
        onClick={() => {
          if (!isOpen && !isMobile) {
            updatePosition();
          }
          setIsOpen(!isOpen);
        }}
        style={
          selectedProvider !== "custom"
            ? isDark
              ? {
                  borderColor: "rgba(255, 255, 255, 0.14)",
                  background:
                    "linear-gradient(155deg, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0.015) 45%, rgba(24, 26, 24, 0.92) 100%), #181A18",
                  boxShadow:
                    "0 6px 18px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.24)",
                }
              : {
                  borderColor: `${accentColor}40`,
                }
            : undefined
        }
        className={`inline-flex items-center gap-1.5 min-h-[34px] md:min-h-0 md:h-7 px-2.5 rounded-full text-xs font-medium transition-all duration-200 cursor-pointer select-none border ${
          selectedProvider === "custom"
            ? isDark
              ? "bg-emerald-950/40 hover:bg-emerald-900/50 border-emerald-500/40 text-emerald-200 shadow-sm"
              : "bg-emerald-50/90 hover:bg-emerald-100 border-emerald-300 text-emerald-900 shadow-sm"
            : isDark
            ? "hover:opacity-90 text-zinc-100 shadow-sm"
            : "bg-white/80 hover:bg-white text-slate-900 shadow-sm"
        }`}
        title="Select AI Agent / Model Provider"
        aria-expanded={isOpen}
      >
        <ModelIcon modelId={currentModelObj.id} isDark={isDark} accentColor={accentColor} className="w-3.5 h-3.5 shrink-0" />
        <span className="font-semibold whitespace-nowrap max-w-[110px] sm:max-w-none truncate">{currentModelObj.name}</span>
        <div className={`transition-transform duration-200 opacity-70 ${isOpen ? "rotate-180" : ""}`}>
          <ChevronDownIcon ref={chevronRef} size={13} duration={0.6} />
        </div>
      </button>

      {/* 2A. Mobile Native Bottom Sheet Drawer (< 768px) */}
      {mounted && isMobile && (
        <MobileDrawer
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          title="Select AI Model"
          subtitle="Choose inference provider & intelligence tier"
          headerIcon={<ModelIcon modelId={currentModelObj.id} isDark={isDark} accentColor={accentColor} className="w-5 h-5" boxed />}
          isDark={isDark}
          accentColor={accentColor}
        >
          {pickerInnerContent}
        </MobileDrawer>
      )}

      {/* 2B. Desktop Portalled Glassmorphic Dropdown Panel (>= 768px) */}
      {mounted &&
        !isMobile &&
        isOpen &&
        createPortal(
          <div
            ref={dropdownRef}
            style={{
              position: "fixed",
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              width: `${coords.width}px`,
              transform: coords.openUpwards ? "translateY(-100%)" : "none",
              zIndex: 999999,
              borderColor: isDark ? `${accentColor}40` : `${accentColor}35`,
              background: isDark
                ? `linear-gradient(180deg, ${accentColor}16 0%, rgba(12, 14, 22, 0.97) 140px)`
                : undefined,
              boxShadow: isDark
                ? `0 20px 50px rgba(0,0,0,0.85), 0 0 24px ${accentColor}25`
                : undefined,
            }}
            className={`rounded-2xl overflow-hidden shadow-2xl transition-all duration-200 border animate-in fade-in-0 zoom-in-95 ${
              isDark
                ? "bg-[#0c0e16]/95 text-white backdrop-blur-2xl"
                : "bg-white/95 text-slate-900 shadow-[0_20px_50px_rgba(0,0,0,0.16)] backdrop-blur-2xl"
            }`}
          >
            {pickerInnerContent}
          </div>,
          document.body
        )}
    </>
  );
}

/**
 * Clean Mobile Header Model Selector (inspired by @reui/c-dropdown-menu-18 / Select_model.jsx)
 * Strictly handles lightweight model switching in the mobile top bar; full config remains in Settings.
 */
export function MobileModelDropdown({
  selectedProvider,
  selectedModel,
  onSelect,
  isDark,
  hasCustomAgentKey,
  accentColor = "#a855f7",
}: ModelPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [internalHasKey, setInternalHasKey] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number }>({ top: 56, left: 56 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("astra_custom_agent_key");
      setInternalHasKey(Boolean(stored && stored.trim()));
    }
  }, [hasCustomAgentKey, isOpen]);

  const showCustom = hasCustomAgentKey ?? internalHasKey;
  const availableProviders = showCustom
    ? [...PROVIDERS_CONFIG, CUSTOM_AGENT_PROVIDER]
    : PROVIDERS_CONFIG;

  const flatModels = availableProviders.flatMap((provider) =>
    provider.models.map((m) => ({
      ...m,
      providerId: provider.id,
      providerName: provider.name,
      Icon: provider.icon,
    }))
  );

  const currentItem =
    flatModels.find((m) => m.id === selectedModel && m.providerId === selectedProvider) ||
    flatModels[0];

  const updateCoords = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const menuWidth = 236;
    const left = Math.max(12, Math.min(rect.left, window.innerWidth - menuWidth - 12));
    setCoords({ top: rect.bottom + 8, left });
  };

  useEffect(() => {
    if (!isOpen) return;
    updateCoords();

    function handleOutside(e: MouseEvent | TouchEvent) {
      const target = e.target as Node;
      if (
        triggerRef.current &&
        !triggerRef.current.contains(target) &&
        menuRef.current &&
        !menuRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    }

    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    document.addEventListener("keydown", handleEsc);
    window.addEventListener("resize", updateCoords);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      document.removeEventListener("keydown", handleEsc);
      window.removeEventListener("resize", updateCoords);
    };
  }, [isOpen]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => {
          if (!isOpen) updateCoords();
          setIsOpen((prev) => !prev);
        }}
        style={
          isDark
            ? {
                borderColor: "rgba(255, 255, 255, 0.14)",
                background:
                  "linear-gradient(155deg, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0.015) 45%, rgba(24, 26, 24, 0.92) 100%), #181A18",
                boxShadow:
                  "0 6px 18px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.24)",
              }
            : {
                borderColor: `${accentColor}40`,
                backgroundColor: "rgba(255, 255, 255, 0.72)",
              }
        }
        className={`md:hidden inline-flex items-center gap-2 min-h-[38px] px-3 rounded-xl border backdrop-blur-md text-xs font-semibold transition-all cursor-pointer select-none shadow-sm max-w-[175px] ${
          isDark ? "text-zinc-100 hover:bg-white/10" : "text-slate-900 hover:bg-white"
        }`}
        aria-expanded={isOpen}
        aria-label="Select model"
      >
        <ModelIcon modelId={currentItem.id} isDark={isDark} accentColor={accentColor} className="w-4 h-4 shrink-0" />
        <span className="truncate">{currentItem.name}</span>
        <div className={`ml-auto transition-transform duration-200 opacity-70 ${isOpen ? "rotate-180" : ""}`}>
          <ChevronDownIcon size={14} duration={0.6} />
        </div>
      </button>

      {mounted &&
        isOpen &&
        createPortal(
          <div
            ref={menuRef}
            style={{
              position: "fixed",
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              width: "242px",
              zIndex: 999999,
              borderColor: isDark ? `${accentColor}45` : `${accentColor}35`,
              background: isDark
                ? `linear-gradient(180deg, ${accentColor}18 0%, rgba(12, 14, 22, 0.97) 140px)`
                : undefined,
              boxShadow: isDark
                ? `0 20px 50px rgba(0,0,0,0.85), 0 0 24px ${accentColor}28`
                : "0 20px 45px rgba(0,0,0,0.16)",
            }}
            className={`rounded-2xl border p-1.5 backdrop-blur-2xl shadow-2xl animate-in fade-in-0 zoom-in-95 duration-150 origin-top-left ${
              isDark
                ? "bg-[#0c0e16]/95 text-white"
                : "bg-white/95 text-slate-900"
            }`}
          >
            <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider opacity-55 select-none">
              Model
            </div>
            <div className="space-y-0.5 max-h-[60dvh] overflow-y-auto no-scrollbar">
              {flatModels.map((item) => {
                const isSelected =
                  selectedModel === item.id && selectedProvider === item.providerId;
                const isCustom = item.providerId === "custom";
                return (
                  <button
                    key={`${item.providerId}-${item.id}`}
                    type="button"
                    onClick={() => {
                      onSelect(item.providerId, item.id);
                      setIsOpen(false);
                    }}
                    style={
                      isSelected && !isCustom
                        ? isDark
                          ? {
                              backgroundColor: `${accentColor}28`,
                              borderColor: `${accentColor}70`,
                            }
                          : {
                              backgroundColor: `${accentColor}18`,
                              borderColor: `${accentColor}55`,
                            }
                        : undefined
                    }
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2.5 rounded-xl text-left text-xs font-medium transition-colors cursor-pointer border ${
                      isSelected
                        ? isCustom
                          ? isDark
                            ? "bg-emerald-600/30 text-emerald-100 border-emerald-500/50"
                            : "bg-emerald-100 text-emerald-950 border-emerald-300 font-semibold"
                          : isDark
                          ? "text-white"
                          : "text-slate-950 font-semibold"
                        : isDark
                        ? "border-transparent hover:bg-white/[0.06] text-zinc-200 hover:text-white"
                        : "border-transparent hover:bg-black/[0.04] text-slate-800"
                    }`}
                  >
                    <ModelIcon modelId={item.id} isDark={isDark} accentColor={accentColor} className="w-3.5 h-3.5" boxed />
                    <span className="truncate flex-1">{item.name}</span>
                    {isSelected && (
                      <svg
                        style={!isCustom ? { color: accentColor } : undefined}
                        className={`w-4 h-4 shrink-0 ${isCustom ? "text-emerald-400" : ""}`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2.5"
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    )}
                  </button>
                );
              })}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
