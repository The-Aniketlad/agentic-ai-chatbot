"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { GlassOrb } from "@/components/ui/orb";
import {
  BotIcon,
  UsersIcon,
  type UsersIconHandle,
  ZapIcon,
  type ZapIconHandle,
  WrenchIcon,
  type WrenchIconHandle,
  ArrowUpIcon,
  type ArrowUpIconHandle,
  SquarePenIcon,
  type SquarePenIconHandle,
  CircleChevronDownIcon,
  MoonIcon,
  SunMediumIcon,
  EllipsisVerticalIcon,
  EyeIcon,
} from "@animateicons/react/lucide";
import { Bot } from "@/components/animate-ui/icons/bot";
import {
  PanelLeftOpenGlassIcon,
  PanelLeftCloseGlassIcon,
  CodeGlassIcon,
  AnnotationGlassIcon,
} from "@thesvg/ui-react";
import { useIsMobile } from "@/components/ui/mobile-drawer";
import { CheckmarkCircle01Icon } from "@animateicons/react/huge";
import { AccountSettingsModal } from "@/components/ui/account-settings-modal";
import { ModelPicker, MobileModelDropdown } from "@/components/ui/model-picker";
import { FileUploadCard, UploadedFile } from "@/components/ui/file-upload-card";
import { AccountSettingsDropdown } from "@/components/ui/account-settings-dropdown";
import { ClearHistoryDropdown } from "@/components/ui/clear-history-dropdown";
import { ApiKeysModal } from "@/components/ui/api-keys-modal";
import { AiResponseSettingsModal } from "@/components/ui/ai-response-settings-modal";
import {
  PersonalizationModal,
  type FontDensity,
} from "@/components/ui/personalization-modal";
import { KeyboardShortcutsModal } from "@/components/ui/keyboard-shortcuts-modal";
import { TokenUsageBadge } from "@/components/ui/token-usage-badge";
import {
  AgentUsageModal,
  DEFAULT_TELEMETRY,
  createDefaultTelemetry,
  checkAndResetDailyTelemetry,
  type AgentTelemetryData,
} from "@/components/ui/agent-usage-modal";
import { PromptAttachments } from "@/components/ui/prompt-attachments";
import {
  MessageAttachments,
  type MessageAttachmentMeta,
} from "@/components/ui/message-attachments";
import { AgentThinking } from "@/components/application/agent-thinking/agent-thinking";
import {
  ChatHistorySkeleton,
  SidebarSessionSkeleton,
} from "@/components/ui/skeleton";
import { ChatContextMenu } from "@/components/ui/chat-context-menu";
import { AstraAvatar } from "@/components/ui/astra-avatar";
import { Artifact, extractArtifacts } from "@/lib/artifact-parser";
import { ArtifactCard } from "@/components/ui/artifact-card";
import { ArtifactCanvas } from "@/components/ui/artifact-canvas";
import { ResizableDivider } from "@/components/ui/resizable-divider";

export type Message = {
  role: "user" | "assistant";
  content: string;
  agentTitle?: string;
  attachments?: MessageAttachmentMeta[];
};

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
  isPinned?: boolean;
}

function hexToRgb(hex: string): string {
  const cleanHex = hex.replace("#", "");
  if (cleanHex.length === 3) {
    const r = parseInt(cleanHex[0] + cleanHex[0], 16);
    const g = parseInt(cleanHex[1] + cleanHex[1], 16);
    const b = parseInt(cleanHex[2] + cleanHex[2], 16);
    return `${r}, ${g}, ${b}`;
  }
  const r = parseInt(cleanHex.substring(0, 2), 16) || 168;
  const g = parseInt(cleanHex.substring(2, 4), 16) || 85;
  const b = parseInt(cleanHex.substring(4, 6), 16) || 247;
  return `${r}, ${g}, ${b}`;
}

// Custom SVG Icons
function AtSignIcon() {
  return (
    <svg aria-hidden="true" width="15" height="15" viewBox="0 0 16 16" fill="none">
      <path
        d="M10.4 5.59963V8.59962C10.4 9.07701 10.5896 9.53485 10.9272 9.87242C11.2648 10.21 11.7226 10.3996 12.2 10.3996C12.6774 10.3996 13.1352 10.21 13.4728 9.87242C13.8104 9.53485 14 9.07701 14 8.59962V7.99962C13.9999 6.64544 13.5417 5.33111 12.7 4.27035C11.8582 3.20958 10.6823 2.46476 9.36359 2.15701C8.04484 1.84925 6.66076 1.99665 5.43641 2.57525C4.21206 3.15384 3.21944 4.1296 2.61996 5.34386C2.02048 6.55812 1.84939 7.93947 2.13451 9.26329C2.41963 10.5871 3.14419 11.7756 4.19038 12.6354C5.23657 13.4952 6.54286 13.9758 7.89684 13.9991C9.25083 14.0224 10.5729 13.587 11.648 12.7636M10.4 7.99962C10.4 9.32511 9.32549 10.3996 8 10.3996C6.67452 10.3996 5.6 9.32511 5.6 7.99962C5.6 6.67414 6.67452 5.59963 8 5.59963C9.32549 5.59963 10.4 6.67414 10.4 7.99962Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PaperclipIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
        d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
      />
    </svg>
  );
}





const FOCUS_AGENTS_CONFIG = {
  researcher: {
    label: "Search the web",
    title: "Research Analyst Agent",
    icon: (
      <svg className="w-3.5 h-3.5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <circle cx="10.5" cy="10.5" r="6.5" strokeWidth="2" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 16l4 4" />
      </svg>
    ),
    badgeDark: "bg-blue-500/25 text-blue-200 border-blue-400/40 shadow-[0_0_12px_rgba(59,130,246,0.3)]",
    badgeLight: "bg-blue-100 text-blue-900 border-blue-300 shadow-sm",
    textColorDark: "text-blue-400",
    textColorLight: "text-blue-700",
  },
  coder: {
    label: "Write code",
    title: "Software Engineer Agent",
    icon: <span className="text-purple-400 text-xs">💻</span>,
    badgeDark: "bg-purple-500/25 text-purple-200 border-purple-400/40 shadow-[0_0_12px_rgba(168,85,247,0.3)]",
    badgeLight: "bg-purple-100 text-purple-900 border-purple-300 shadow-sm",
    textColorDark: "text-purple-400",
    textColorLight: "text-purple-700",
  },
  summarizer: {
    label: "Summarize",
    title: "Executive Summarizer Agent",
    icon: <span className="text-orange-400 text-xs">📄</span>,
    badgeDark: "bg-amber-500/25 text-amber-200 border-amber-400/40 shadow-[0_0_12px_rgba(245,158,11,0.3)]",
    badgeLight: "bg-amber-100 text-amber-900 border-amber-300 shadow-sm",
    textColorDark: "text-amber-400",
    textColorLight: "text-amber-700",
  },
} as const;

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const activeSessionIdRef = useRef<string | null>(null);
  activeSessionIdRef.current = activeSessionId;
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSessionLoading, setIsSessionLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const isMountedRef = useRef(false);
  const isHydratingRef = useRef(true);
  const [contextMenu, setContextMenu] = useState<{
    sessionId: string;
    x: number;
    y: number;
    isPinned: boolean;
  } | null>(null);
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [greeting, setGreeting] = useState("Good Afternoon");
  const [searchFilter, setSearchFilter] = useState("");
  const [selectedProvider, setSelectedProvider] = useState<"groq" | "openrouter" | "auto" | "custom">("groq");
  const [selectedModel, setSelectedModel] = useState<string>("openai/gpt-oss-20b");
  const [activeFocusAgent, setActiveFocusAgent] = useState<"researcher" | "coder" | "summarizer" | null>(null);
  const [hasCustomAgentKey, setHasCustomAgentKey] = useState(false);
  const [isFileUploadOpen, setIsFileUploadOpen] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isApiKeysModalOpen, setIsApiKeysModalOpen] = useState(false);
  const [isResponseSettingsOpen, setIsResponseSettingsOpen] = useState(false);
  const [isPersonalizationModalOpen, setIsPersonalizationModalOpen] = useState(false);
  const [isShortcutsModalOpen, setIsShortcutsModalOpen] = useState(false);
  const [isAgentUsageModalOpen, setIsAgentUsageModalOpen] = useState(false);
  const [globalSavedToast, setGlobalSavedToast] = useState<string | null>(null);
  const globalToastTimerRef = useRef<NodeJS.Timeout | null>(null);
  const openedFromSettingsRef = useRef(false);
  const [isSubModalFromMenu, setIsSubModalFromMenu] = useState(false);

  // Navigation layer history stack for step-by-step mobile Back button / gesture support
  type NavLayer = "sidebar" | "account-menu" | "submodal" | "canvas" | "upload" | "context-menu";
  const navStackRef = useRef<NavLayer[]>([]);
  const pushedHistoryDepthRef = useRef(0);
  const programmaticBackCountRef = useRef(0);

  const showSavedToast = (message: string) => {
    if (globalToastTimerRef.current) clearTimeout(globalToastTimerRef.current);
    setGlobalSavedToast(message);
    globalToastTimerRef.current = setTimeout(() => {
      setGlobalSavedToast(null);
    }, 2600);
  };

  const pushNavLayer = (layer: NavLayer) => {
    if (typeof window === "undefined") return;
    if (navStackRef.current[navStackRef.current.length - 1] === layer) return;
    navStackRef.current.push(layer);
    pushedHistoryDepthRef.current += 1;
    window.history.pushState(
      { astraNav: layer, astraDepth: pushedHistoryDepthRef.current },
      ""
    );
  };

  const popTopLayer = (expectedLayer: NavLayer) => {
    if (typeof window === "undefined") return;
    const idx = navStackRef.current.lastIndexOf(expectedLayer);
    if (idx === -1) return;
    const rawSteps = navStackRef.current.length - idx;
    navStackRef.current.splice(idx);

    const stateDepth =
      typeof window.history.state?.astraDepth === "number"
        ? window.history.state.astraDepth
        : 0;
    const stepsToPop = Math.min(rawSteps, pushedHistoryDepthRef.current, stateDepth);
    if (stepsToPop <= 0) return;

    pushedHistoryDepthRef.current -= stepsToPop;
    programmaticBackCountRef.current += 1;
    window.history.go(-stepsToPop);
  };

  const openSidebarUi = () => {
    setIsSidebarOpen(true);
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      pushNavLayer("sidebar");
    }
  };

  const closeSidebarUi = () => {
    setIsSidebarOpen(false);
    popTopLayer("sidebar");
  };

  const openFileUploadUi = () => {
    setIsFileUploadOpen(true);
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      pushNavLayer("upload");
    }
  };

  const closeFileUploadUi = () => {
    setIsFileUploadOpen(false);
    popTopLayer("upload");
  };

  const toggleFileUploadUi = () => {
    if (isFileUploadOpen) closeFileUploadUi();
    else openFileUploadUi();
  };

  const openCanvasUi = () => {
    setIsCanvasOpen(true);
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      pushNavLayer("canvas");
    }
  };

  const closeCanvasUi = () => {
    setIsCanvasOpen(false);
    popTopLayer("canvas");
  };

  const handleAccountMenuOpenChange = (open: boolean) => {
    if (open) {
      setIsAccountMenuOpen(true);
      pushNavLayer("account-menu");
    } else {
      setIsAccountMenuOpen(false);
      popTopLayer("account-menu");
    }
  };

  type SubModalKind = "profile" | "api-keys" | "response" | "personalization" | "shortcuts" | "usage";

  const clearAllSubModals = () => {
    setIsProfileModalOpen(false);
    setIsApiKeysModalOpen(false);
    setIsResponseSettingsOpen(false);
    setIsPersonalizationModalOpen(false);
    setIsShortcutsModalOpen(false);
    setIsAgentUsageModalOpen(false);
  };

  const openSubModal = (kind: SubModalKind, fromSettingsMenu: boolean) => {
    clearAllSubModals();
    openedFromSettingsRef.current = fromSettingsMenu;
    setIsSubModalFromMenu(fromSettingsMenu);
    if (fromSettingsMenu) {
      // Hide menu cleanly while sub-modal is focused, keeping "account-menu" in history stack!
      setIsAccountMenuOpen(false);
    }
    if (kind === "profile") setIsProfileModalOpen(true);
    else if (kind === "api-keys") setIsApiKeysModalOpen(true);
    else if (kind === "response") setIsResponseSettingsOpen(true);
    else if (kind === "personalization") setIsPersonalizationModalOpen(true);
    else if (kind === "shortcuts") setIsShortcutsModalOpen(true);
    else if (kind === "usage") setIsAgentUsageModalOpen(true);
    pushNavLayer("submodal");
  };

  // Back 1 step (to Account & Settings if opened from menu, or straight back if opened directly)
  const returnFromSubModal = (syncHistory = true) => {
    clearAllSubModals();
    if (openedFromSettingsRef.current) {
      openedFromSettingsRef.current = false;
      setIsSubModalFromMenu(false);
      setIsAccountMenuOpen(true);
    } else {
      setIsSubModalFromMenu(false);
    }
    if (syncHistory) {
      popTopLayer("submodal");
    }
  };

  // Close completely out of Settings (X button inside sub-modal)
  const dismissSubModalCompletely = () => {
    clearAllSubModals();
    setIsAccountMenuOpen(false);
    setIsSubModalFromMenu(false);
    if (openedFromSettingsRef.current) {
      openedFromSettingsRef.current = false;
      popTopLayer("account-menu");
    } else {
      popTopLayer("submodal");
    }
  };

  // Latest state refs for popstate hardware back button listener (populated below after canvas state)
  const backStateRef = useRef({
    hasSubModal: false,
    isAccountMenuOpen: false,
    isCanvasOpen: false,
    isFileUploadOpen: false,
    hasContextMenu: false,
    isSidebarOpen: false,
  });
  const [telemetryData, setTelemetryData] = useState<AgentTelemetryData>(DEFAULT_TELEMETRY);
  const [accentColor, setAccentColor] = useState<string>("#a855f7");
  const [fontDensity, setFontDensity] = useState<FontDensity>("default");
  const [userName, setUserName] = useState<string>("Aniket Lad");
  const [userDomain, setUserDomain] = useState<string>("developer");
  const [attachedFiles, setAttachedFiles] = useState<UploadedFile[]>([]);
  const [activeTrigger, setActiveTrigger] = useState<"hero" | "footer">("hero");
  const paperclipBtnRef = useRef<HTMLButtonElement>(null);
  const footerPaperclipBtnRef = useRef<HTMLButtonElement>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);
  const isMobile = useIsMobile();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const botIconRef = useRef<{ startAnimation: () => void; stopAnimation: () => void } | null>(null);
  const squadIconRef = useRef<UsersIconHandle>(null);
  const cascadeIconRef = useRef<ZapIconHandle>(null);
  const toolsIconRef = useRef<WrenchIconHandle>(null);
  const heroSendIconRef = useRef<ArrowUpIconHandle>(null);
  const footerSendIconRef = useRef<ArrowUpIconHandle>(null);
  const headerNewChatIconRef = useRef<SquarePenIconHandle>(null);
  const sidebarNewChatIconRef = useRef<SquarePenIconHandle>(null);
  const typingTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Live Artifacts Canvas State
  const [activeArtifact, setActiveArtifact] = useState<Artifact | null>(null);
  const [isCanvasOpen, setIsCanvasOpen] = useState(false);
  const [splitWidthPercent, setSplitWidthPercent] = useState<number>(54);
  const [isDraggingSplitter, setIsDraggingSplitter] = useState(false);

  const workAreaRef = useRef<HTMLDivElement>(null);
  const activeArtifactRef = useRef<Artifact | null>(null);
  activeArtifactRef.current = activeArtifact;
  const isCanvasOpenRef = useRef(false);
  isCanvasOpenRef.current = isCanvasOpen;

  backStateRef.current = {
    hasSubModal:
      isProfileModalOpen ||
      isApiKeysModalOpen ||
      isResponseSettingsOpen ||
      isPersonalizationModalOpen ||
      isShortcutsModalOpen ||
      isAgentUsageModalOpen,
    isAccountMenuOpen,
    isCanvasOpen,
    isFileUploadOpen,
    hasContextMenu: Boolean(contextMenu),
    isSidebarOpen,
  };

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      if (programmaticBackCountRef.current > 0) {
        programmaticBackCountRef.current -= 1;
        return;
      }
      // Browser/Phone already popped 1 history entry; sync our React stack step-by-step
      navStackRef.current.pop();
      pushedHistoryDepthRef.current =
        typeof event.state?.astraDepth === "number"
          ? event.state.astraDepth
          : Math.max(0, pushedHistoryDepthRef.current - 1);
      const s = backStateRef.current;

      if (s.hasSubModal) {
        returnFromSubModal(false);
      } else if (s.isAccountMenuOpen) {
        setIsAccountMenuOpen(false);
      } else if (s.isCanvasOpen && typeof window !== "undefined" && window.innerWidth < 1024) {
        setIsCanvasOpen(false);
      } else if (s.isFileUploadOpen) {
        setIsFileUploadOpen(false);
      } else if (s.hasContextMenu) {
        setContextMenu(null);
      } else if (s.isSidebarOpen && typeof window !== "undefined" && window.innerWidth < 768) {
        setIsSidebarOpen(false);
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Auto-open artifacts EVERY TIME code/artifacts are generated + live sync while streaming
  useEffect(() => {
    if (!messages || messages.length === 0) {
      setIsCanvasOpen(false);
      setActiveArtifact(null);
      return;
    }

    const lastMsg = messages[messages.length - 1];
    if (lastMsg.role === "assistant" && lastMsg.content) {
      const arts = extractArtifacts(lastMsg.content, messages.length - 1);
      if (arts.length > 0) {
        // 1. If an artifact from this message is currently open, keep its code in sync with streaming!
        const currentActive = activeArtifactRef.current;
        if (currentActive && isCanvasOpenRef.current) {
          const matching = arts.find((a) => a.id === currentActive.id);
          if (matching) {
            if (matching.code !== currentActive.code || matching.title !== currentActive.title) {
              setActiveArtifact(matching);
            }
            return;
          }
        }

        // 2. Select the primary substantive artifact and ALWAYS auto-open the Canvas preview!
        const primaryArt = arts.reduce((best, curr) => {
          if (curr.previewable && !best.previewable) return curr;
          if (!curr.previewable && best.previewable) return best;
          return curr.lineCount > best.lineCount ? curr : best;
        }, arts[0]);

        setActiveArtifact(primaryArt);
        setIsCanvasOpen(true);
      }
    }
  }, [messages]);

  // Collect all artifacts in the active conversation
  const currentSessionArtifacts = useMemo(() => {
    if (!messages || messages.length === 0) return [];
    const all: Artifact[] = [];
    messages.forEach((m, idx) => {
      if (m.role === "assistant") {
        all.push(...extractArtifacts(m.content, idx));
      }
    });
    return all;
  }, [messages]);

  // Handle adding new files and auto-extracting text & previews (PDFs, docs, images, code)
  async function handleFilesChange(newFiles: File[]) {
    const formattedFiles: UploadedFile[] = newFiles.map((file) => {
      const isImg = file.type.startsWith("image/");
      const isPdf = file.type === "application/pdf" || file.name.endsWith(".pdf");
      const kind = isImg ? "image" : isPdf ? "pdf" : "document";
      return {
        id: `${file.name}-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        file,
        progress: 30,
        status: "uploading",
        kind,
      };
    });

    setAttachedFiles((prev) => [...prev, ...formattedFiles]);

    // Process each file asynchronously so text and thumbnails are ready
    for (const item of formattedFiles) {
      const file = item.file;
      try {
        if (file.type.startsWith("image/")) {
          const reader = new FileReader();
          reader.onload = (e) => {
            const dataUrl = e.target?.result as string;
            setAttachedFiles((prev) =>
              prev.map((f) =>
                f.id === item.id
                  ? {
                      ...f,
                      progress: 100,
                      status: "completed",
                      dataUrl,
                      extractedText: `[Image File: "${file.name}" (${(file.size / 1024).toFixed(1)} KB)]`,
                    }
                  : f
              )
            );
          };
          reader.readAsDataURL(file);
        } else if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
          const formData = new FormData();
          formData.append("file", file);
          const res = await fetch("/api/parse-document", {
            method: "POST",
            body: formData,
          });
          if (res.ok) {
            const data = await res.json();
            setAttachedFiles((prev) =>
              prev.map((f) =>
                f.id === item.id
                  ? {
                      ...f,
                      progress: 100,
                      status: "completed",
                      extractedText: data.text,
                      kind: "pdf",
                    }
                  : f
              )
            );
          } else {
            throw new Error("Failed to parse PDF document");
          }
        } else {
          // Plain text / code / csv / markdown
          const text = await file.text();
          setAttachedFiles((prev) =>
            prev.map((f) =>
              f.id === item.id
                ? {
                    ...f,
                    progress: 100,
                    status: "completed",
                    extractedText: text,
                    kind: "document",
                  }
                : f
            )
          );
        }
      } catch (err) {
        console.warn("File processing error:", err);
        setAttachedFiles((prev) =>
          prev.map((f) =>
            f.id === item.id
              ? {
                  ...f,
                  progress: 100,
                  status: "completed",
                  extractedText: `[Attached Document: "${file.name}"]`,
                }
              : f
          )
        );
      }
    }
  }

  // Typewriter effect for prompt bar suggestion chips (Only inputs to prompt bar, does not send)
  function handleChipClick(promptText: string, focusAgent?: "researcher" | "coder" | "summarizer") {
    if (focusAgent) {
      setActiveFocusAgent(focusAgent);
    }
    if (typingTimerRef.current) {
      clearInterval(typingTimerRef.current);
    }

    let i = 0;
    setInput("");
    typingTimerRef.current = setInterval(() => {
      i++;
      setInput(promptText.slice(0, i));
      if (i >= promptText.length) {
        if (typingTimerRef.current) clearInterval(typingTimerRef.current);
        textareaRef.current?.focus();
      }
    }, 15);
  }

  function handleSelectSession(session: ChatSession) {
    if (activeSessionId === session.id) return;
    setIsSessionLoading(true);
    activeSessionIdRef.current = session.id;
    setActiveSessionId(session.id);
    setMessages(session.messages);
    setInput("");
    setAttachedFiles([]);
    setIsFileUploadOpen(false);
    if (typeof window !== "undefined") {
      localStorage.setItem("astra_active_session_id", session.id);
      localStorage.setItem("astra_chat_history", JSON.stringify(session.messages));
      if (window.innerWidth < 768) {
        setIsSidebarOpen(false);
      }
    }
    setTimeout(() => {
      setIsSessionLoading(false);
    }, 220);
  }

  function handleDeleteSession(e: React.MouseEvent, id: string) {
    e.stopPropagation();
    setSessions((prev) => {
      const remaining = prev.filter((s) => s.id !== id);
      if (typeof window !== "undefined") {
        localStorage.setItem("astra_chat_sessions", JSON.stringify(remaining));
      }
      return remaining;
    });
    if (activeSessionId === id || activeSessionIdRef.current === id) {
      activeSessionIdRef.current = null;
      setActiveSessionId(null);
      setMessages([]);
      if (typeof window !== "undefined") {
        localStorage.setItem("astra_active_session_id", "new");
        localStorage.removeItem("astra_chat_history");
      }
    }
  }

  function handleTogglePin(id: string) {
    setSessions((prev) => {
      const updated = prev.map((s) => (s.id === id ? { ...s, isPinned: !s.isPinned } : s));
      if (typeof window !== "undefined") {
        localStorage.setItem("astra_chat_sessions", JSON.stringify(updated));
      }
      return updated;
    });
  }

  function handleStartRename(session: ChatSession) {
    setEditingSessionId(session.id);
    setEditingTitle(session.title);
  }

  function handleSaveRename(id: string) {
    if (!editingTitle.trim()) {
      setEditingSessionId(null);
      return;
    }
    setSessions((prev) => {
      const updated = prev.map((s) => (s.id === id ? { ...s, title: editingTitle.trim() } : s));
      if (typeof window !== "undefined") {
        localStorage.setItem("astra_chat_sessions", JSON.stringify(updated));
      }
      return updated;
    });
    setEditingSessionId(null);
  }

  function handleClearAllSessions() {
    setSessions([]);
    setActiveSessionId(null);
    activeSessionIdRef.current = null;
    setMessages([]);
    if (typeof window !== "undefined") {
      localStorage.removeItem("astra_chat_sessions");
      localStorage.removeItem("astra_chat_history");
      localStorage.setItem("astra_active_session_id", "new");
    }
  }

  // Smooth progress animation simulation (0% -> 100%)
  useEffect(() => {
    const uploadingFiles = attachedFiles.filter((f) => f.status === "uploading");
    if (uploadingFiles.length === 0) return;

    const interval = setInterval(() => {
      setAttachedFiles((prev) =>
        prev.map((f) => {
          if (f.status === "uploading") {
            const nextProgress = Math.min(f.progress + 30, 100);
            return {
              ...f,
              progress: nextProgress,
              status: nextProgress >= 100 ? "completed" : "uploading",
            };
          }
          return f;
        })
      );
    }, 200);

    return () => clearInterval(interval);
  }, [attachedFiles]);

  function handleFileRemove(id: string) {
    setAttachedFiles((prev) => prev.filter((f) => f.id !== id));
  }

  function handleResetTelemetry() {
    const resetData = createDefaultTelemetry();
    setTelemetryData(resetData);
    if (typeof window !== "undefined") {
      localStorage.setItem("astra_agent_telemetry", JSON.stringify(resetData));
    }
  }

  async function handleRefreshTelemetry() {
    try {
      const res = await fetch("/api/telemetry", { cache: "no-store" });
      const data = await res.json();

      setTelemetryData((prev) => {
        const { data: verified } = checkAndResetDailyTelemetry(prev);
        if (data && data.success && data.openrouter && data.openrouter.used === 0) {
          verified.providers.openrouter = 0;
        }
        if (typeof window !== "undefined") {
          localStorage.setItem("astra_agent_telemetry", JSON.stringify(verified));
        }
        return { ...verified };
      });
    } catch (err) {
      console.warn("Failed to refresh telemetry from API:", err);
    }
  }

  // 1. Mount: Hydrate client preferences cleanly without hydration mismatch
  useEffect(() => {
    isMountedRef.current = true;
    setIsMounted(true);

    // Trigger welcoming bot animation shortly after mount
    const botTimer = setTimeout(() => {
      botIconRef.current?.startAnimation();
    }, 600);

    // Calculate client local greeting safely inside useEffect (satisfies Next.js 16 prerender rule)
    const hour = new Date().getHours();
    setGreeting(hour < 12 ? "Good Morning" : hour < 18 ? "Good Afternoon" : "Good Evening");

    // Restore saved theme and personalization
    const savedTheme = localStorage.getItem("astra_theme");
    if (savedTheme === "system") {
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      applyTheme(prefersDark ? "dark" : "light");
    } else if (savedTheme === "light" || savedTheme === "dark") {
      applyTheme(savedTheme);
    }

    const savedDensity = (localStorage.getItem("astra_font_density") as FontDensity) || "default";
    setFontDensity(savedDensity);

    const savedAccent = localStorage.getItem("astra_accent_color") || "#a855f7";
    setAccentColor(savedAccent);
    document.documentElement.style.setProperty("--astra-accent", savedAccent);
    document.documentElement.style.setProperty("--astra-accent-rgb", hexToRgb(savedAccent));

    const savedBattery = localStorage.getItem("astra_battery_saver") === "true";
    if (savedBattery) {
      document.documentElement.classList.add("battery-saver");
    }

    const savedName = localStorage.getItem("astra_user_name");
    if (savedName && savedName.trim()) {
      setUserName(savedName.trim());
    }

    const savedDomain = localStorage.getItem("astra_user_domain");
    if (savedDomain && savedDomain.trim()) {
      setUserDomain(savedDomain.trim());
    }

    // Hydrate custom agent key status
    const storedCustomAgentKey = localStorage.getItem("astra_custom_agent_key");
    setHasCustomAgentKey(Boolean(storedCustomAgentKey && storedCustomAgentKey.trim()));

    // Restore Chat Sessions (with automatic deduplication of duplicate sessions)
    const savedSessions = localStorage.getItem("astra_chat_sessions");
    const savedActiveId = localStorage.getItem("astra_active_session_id");

    if (savedSessions) {
      try {
        const parsed = JSON.parse(savedSessions);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // De-duplicate duplicate sessions that have identical content
          const uniqueSessions: ChatSession[] = [];
          const seenFingerprints = new Set<string>();

          for (const s of parsed) {
            if (!s || !s.id) continue;
            const firstMsg = s.messages?.find((m: Message) => m.role === "user")?.content || "";
            const fingerprint = `${s.title}__${s.messages?.length || 0}__${firstMsg.slice(0, 80)}`;
            if (!seenFingerprints.has(fingerprint)) {
              seenFingerprints.add(fingerprint);
              uniqueSessions.push(s);
            }
          }

          const cleanedList = uniqueSessions.length > 0 ? uniqueSessions : parsed;
          setSessions(cleanedList);

          // Respect user state on refresh: if user was in New Chat, DO NOT force-load old chats!
          if (savedActiveId === "new" || savedActiveId === null || savedActiveId === "") {
            activeSessionIdRef.current = null;
            setActiveSessionId(null);
            setMessages([]);
          } else {
            const activeSession = cleanedList.find((s) => s.id === savedActiveId);
            if (activeSession) {
              activeSessionIdRef.current = activeSession.id;
              setActiveSessionId(activeSession.id);
              setMessages(activeSession.messages || []);
            } else {
              // Target session was not found, stay on fresh New Chat
              activeSessionIdRef.current = null;
              setActiveSessionId(null);
              setMessages([]);
            }
          }

          if (cleanedList.length !== parsed.length) {
            localStorage.setItem("astra_chat_sessions", JSON.stringify(cleanedList));
          }
        }
      } catch (err) {
        console.error("Failed to restore sessions:", err);
      }
    } else {
      // Migrate legacy astra_chat_history if available and user didn't request New Chat
      if (savedActiveId !== "new") {
        const savedHistory = localStorage.getItem("astra_chat_history");
        if (savedHistory) {
          try {
            const parsed = JSON.parse(savedHistory);
            if (Array.isArray(parsed) && parsed.length > 0) {
              const initialSession: ChatSession = {
                id: `session_${Date.now()}`,
                title: parsed.find((m: Message) => m.role === "user")?.content.slice(0, 32) || "Active Conversation",
                messages: parsed,
                createdAt: Date.now(),
                updatedAt: Date.now(),
              };
              setSessions([initialSession]);
              activeSessionIdRef.current = initialSession.id;
              setActiveSessionId(initialSession.id);
              setMessages(parsed);
              localStorage.setItem("astra_chat_sessions", JSON.stringify([initialSession]));
              localStorage.setItem("astra_active_session_id", initialSession.id);
            }
          } catch (err) {
            console.error("Failed to restore history:", err);
          }
        }
      }
    }

    // Release hydration lock after initial state stabilizes
    const hydrationTimer = setTimeout(() => {
      isHydratingRef.current = false;
    }, 200);

    // Restore Agent Telemetry with daily auto-refresh (resets to 100% on new day or after break)
    const savedTelemetry = localStorage.getItem("astra_agent_telemetry");
    let currentTelemetryData: AgentTelemetryData | null = null;
    if (savedTelemetry) {
      try {
        const parsed = JSON.parse(savedTelemetry);
        if (parsed && typeof parsed.totalTokensUsed === "number") {
          // If browser has old hardcoded 57240 mock data, purge it so user sees real 100% available
          if (parsed.totalTokensUsed === 57240) {
            currentTelemetryData = null;
          } else {
            currentTelemetryData = parsed;
          }
        }
      } catch (err) {
        console.error("Failed to restore telemetry:", err);
      }
    }

    // Auto-check 00:00 UTC rollover:
    // If user returns after days/weeks or on a new calendar day, this automatically resets to 100% full quota!
    const { data: verifiedTelemetry, wasReset } = checkAndResetDailyTelemetry(currentTelemetryData);
    setTelemetryData(verifiedTelemetry);
    localStorage.setItem("astra_agent_telemetry", JSON.stringify(verifiedTelemetry));
    if (wasReset) {
      console.log("✦ Daily Token Quota automatically refreshed to 100% for UTC date:", verifiedTelemetry.lastResetDate);
    }

    // Periodic UTC rollover check (every 30 seconds) + on window focus (e.g. user resumes tab next morning)
    function verifyUtcMidnightRollover() {
      setTelemetryData((prev) => {
        const { data: checked, wasReset: didReset } = checkAndResetDailyTelemetry(prev);
        if (didReset) {
          localStorage.setItem("astra_agent_telemetry", JSON.stringify(checked));
          console.log("✦ Daily Token Quota automatically refreshed to 100% for new UTC date:", checked.lastResetDate);
        }
        return didReset ? checked : prev;
      });
    }

    const rolloverInterval = setInterval(verifyUtcMidnightRollover, 30000);
    window.addEventListener("focus", verifyUtcMidnightRollover);

    // Verify live provider telemetry
    fetch("/api/telemetry")
      .then((res) => res.json())
      .then((data) => {
        if (data && data.success && data.openrouter) {
          console.log("✦ Real-time provider telemetry verified:", data.openrouter);
        }
      })
      .catch(() => {});

    return () => {
      clearTimeout(botTimer);
      clearTimeout(hydrationTimer);
      clearInterval(rolloverInterval);
      window.removeEventListener("focus", verifyUtcMidnightRollover);
    };
  }, []);

  // 2. Persist chat history, active session, and auto-scroll
  useEffect(() => {
    if (isHydratingRef.current || !isMountedRef.current || messages.length === 0) return;

    localStorage.setItem("astra_chat_history", JSON.stringify(messages));
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });

    // Auto-sync current conversation thread into sessions list and localStorage
    setSessions((prev) => {
      const currentId = activeSessionIdRef.current;
      if (!currentId) return prev; // Do NOT generate unlinked sessions on arbitrary message updates

      const firstUserMsg = messages.find((m) => m.role === "user")?.content || "Conversation";
      const title = firstUserMsg.slice(0, 36) || "New Conversation";

      const exists = prev.some((s) => s.id === currentId);
      let updatedList: ChatSession[];
      if (exists) {
        updatedList = prev.map((s) =>
          s.id === currentId
            ? {
                ...s,
                messages,
                updatedAt: Date.now(),
                title: s.title === "New Conversation" ? title : s.title,
              }
            : s
        );
      } else {
        updatedList = [
          {
            id: currentId,
            title,
            messages,
            createdAt: Date.now(),
            updatedAt: Date.now(),
          },
          ...prev,
        ];
      }

      if (typeof window !== "undefined") {
        localStorage.setItem("astra_chat_sessions", JSON.stringify(updatedList));
      }
      return updatedList;
    });
  }, [messages]);

  // 3. Theme application helper
  function applyTheme(nextTheme: "dark" | "light") {
    setTheme(nextTheme);
    if (nextTheme === "light") {
      document.documentElement.classList.add("light");
      document.documentElement.classList.remove("dark");
      document.documentElement.style.backgroundColor = "#845fe2";
      document.documentElement.style.backgroundImage = "linear-gradient(315deg, #845fe2 0%, #dec9ff 100%)";
    } else {
      document.documentElement.classList.add("dark");
      document.documentElement.classList.remove("light");
      document.documentElement.style.backgroundColor = "#1C1C26";
      document.documentElement.style.backgroundImage = "none";
    }
  }

  // Manual theme toggle
  function toggleTheme() {
    const nextTheme = theme === "dark" ? "light" : "dark";
    localStorage.setItem("astra_theme", nextTheme);
    applyTheme(nextTheme);
  }

  // 4. Start fresh conversation (Safely keeps previous sessions intact in sidebar!)
  function handleNewChat() {
    activeSessionIdRef.current = null;
    setActiveSessionId(null);
    setMessages([]);
    setInput("");
    setAttachedFiles([]);
    setIsFileUploadOpen(false);
    setIsCanvasOpen(false);
    setActiveArtifact(null);
    setShowScrollToBottom(false);
    if (typeof window !== "undefined") {
      localStorage.setItem("astra_active_session_id", "new");
      localStorage.removeItem("astra_chat_history");
      if (window.innerWidth < 768) {
        setIsSidebarOpen(false);
      }
    }
  }

  // Auto-resize textarea as user types
  function handleInput(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setInput(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = `${Math.min(e.target.scrollHeight, 180)}px`;
  }

  // Handle enter key (Enter to send, Shift+Enter for newline)
  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  }

  // Global Keyboard Shortcuts Listener (Industry Standard: Mac Cmd / Windows Ctrl)
  useEffect(() => {
    function handleGlobalKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      const isMac =
        typeof window !== "undefined" &&
        /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);
      const modifier = isMac ? e.metaKey : e.ctrlKey;

      // 1. Esc: Close active modals (stepping back cleanly)
      if (e.key === "Escape") {
        if (backStateRef.current.hasSubModal) {
          returnFromSubModal(true);
        } else if (backStateRef.current.isAccountMenuOpen) {
          handleAccountMenuOpenChange(false);
        } else if (backStateRef.current.isFileUploadOpen) {
          closeFileUploadUi();
        } else if (backStateRef.current.isCanvasOpen) {
          closeCanvasUi();
        } else if (backStateRef.current.hasContextMenu) {
          setContextMenu(null);
        } else if (backStateRef.current.isSidebarOpen && window.innerWidth < 768) {
          closeSidebarUi();
        }
        return;
      }

      // 2. Cmd/Ctrl + K: Toggle Keyboard Shortcuts Modal
      if (modifier && (e.key.toLowerCase() === "k" || e.code === "KeyK") && !e.shiftKey) {
        e.preventDefault();
        if (isShortcutsModalOpen) returnFromSubModal(true);
        else openSubModal("shortcuts", false);
        return;
      }

      // 3. Cmd/Ctrl + Shift + O: New Chat
      if (modifier && e.shiftKey && (e.key.toLowerCase() === "o" || e.code === "KeyO")) {
        e.preventDefault();
        handleNewChat();
        return;
      }

      // 4. Cmd/Ctrl + B: Toggle History Sidebar
      if (modifier && !e.shiftKey && (e.key.toLowerCase() === "b" || e.code === "KeyB")) {
        e.preventDefault();
        if (isSidebarOpen) closeSidebarUi();
        else openSidebarUi();
        return;
      }

      // 5. Cmd/Ctrl + Shift + D: Toggle Theme
      if (modifier && e.shiftKey && (e.key.toLowerCase() === "d" || e.code === "KeyD")) {
        e.preventDefault();
        toggleTheme();
        return;
      }

      // 6. Cmd/Ctrl + ,: Open Settings / Personalization
      if (modifier && (e.key === "," || e.code === "Comma")) {
        e.preventDefault();
        openSubModal("personalization", false);
        return;
      }

      // 7. Cmd/Ctrl + U: Toggle File Attach & Upload
      if (modifier && !e.shiftKey && (e.key.toLowerCase() === "u" || e.code === "KeyU")) {
        e.preventDefault();
        toggleFileUploadUi();
        return;
      }

      // 8. Cmd/Ctrl + Shift + K: Open Custom API Keys (BYOK)
      if (modifier && e.shiftKey && (e.key.toLowerCase() === "k" || e.code === "KeyK")) {
        e.preventDefault();
        openSubModal("api-keys", false);
        return;
      }

      // 9. Cmd/Ctrl + Shift + T: Open AI Response Settings
      if (modifier && e.shiftKey && (e.key.toLowerCase() === "t" || e.code === "KeyT")) {
        e.preventDefault();
        openSubModal("response", false);
        return;
      }

      // 10. Cmd/Ctrl + Shift + A: Open Agent Token Usage & Telemetry
      if (modifier && e.shiftKey && (e.key.toLowerCase() === "a" || e.code === "KeyA")) {
        e.preventDefault();
        if (isAgentUsageModalOpen) returnFromSubModal(true);
        else openSubModal("usage", false);
        return;
      }

      // 10. Standalone '/' (outside inputs) or Cmd/Ctrl + '/': Focus prompt bar
      if (!isInput && e.key === "/" && !modifier && !e.shiftKey) {
        e.preventDefault();
        textareaRef.current?.focus();
        return;
      }
      if (modifier && (e.key === "/" || e.code === "Slash")) {
        e.preventDefault();
        textareaRef.current?.focus();
        return;
      }
    }

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => {
      window.removeEventListener("keydown", handleGlobalKeyDown);
    };
  }, [theme]);

  // STRICT: Sends user's typed prompt + extracted document contents to LLM
  async function handleSubmit() {
    let promptToSend = input.trim();
    if (!promptToSend && attachedFiles.length === 0) return;
    if (isLoading) return;

    // Convert attached files into structured MessageAttachmentMeta
    const currentAttachments: MessageAttachmentMeta[] = attachedFiles.map((f) => ({
      id: f.id,
      name: f.file.name,
      size: f.file.size,
      type: f.file.type,
      kind: (f.kind as any) || "document",
      dataUrl: f.dataUrl,
      extractedText: f.extractedText,
    }));

    // If attachments have extracted text, build comprehensive LLM document context
    let llmPrompt = promptToSend;
    if (currentAttachments.length > 0) {
      const docTexts = currentAttachments
        .filter((a) => a.extractedText && a.extractedText.trim())
        .map(
          (a) =>
            `[DOCUMENT ATTACHMENT: "${a.name}" (${(a.size / 1024).toFixed(1)} KB)]\n${a.extractedText}\n[END OF DOCUMENT]`
        )
        .join("\n\n");

      if (docTexts) {
        llmPrompt = promptToSend
          ? `${promptToSend}\n\n--- ATTACHED DOCUMENTS ---\n${docTexts}\n--- END OF ATTACHMENTS ---`
          : `Please analyze the attached document:\n\n${docTexts}`;
      }
    }

    setAttachedFiles([]);
    setIsFileUploadOpen(false);

    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    // Ensure an active session ID exists for this conversation
    let currentSessionId = activeSessionIdRef.current;
    if (!currentSessionId) {
      currentSessionId = `session_${Date.now()}`;
      activeSessionIdRef.current = currentSessionId;
      setActiveSessionId(currentSessionId);
      if (typeof window !== "undefined") {
        localStorage.setItem("astra_active_session_id", currentSessionId);
      }
    }

    const newMessages: Message[] = [
      ...messages,
      {
        role: "user",
        content: promptToSend || (currentAttachments.length > 0 ? "Attached document for analysis" : ""),
        attachments: currentAttachments.length > 0 ? currentAttachments : undefined,
      },
    ];

    setMessages(newMessages);
    setIsLoading(true);

    try {
      const apiMessages = newMessages.map((m, idx) => {
        // Active turn sends expanded prompt with full document text
        if (idx === newMessages.length - 1 && m.role === "user") {
          return { role: m.role, content: llmPrompt };
        }
        return { role: m.role, content: m.content };
      });

      const customGroqKey = typeof window !== "undefined" ? localStorage.getItem("astra_custom_groq_key") || undefined : undefined;
      const customOpenRouterKey = typeof window !== "undefined" ? localStorage.getItem("astra_custom_openrouter_key") || undefined : undefined;
      const customAgentKey = typeof window !== "undefined" ? localStorage.getItem("astra_custom_agent_key") || undefined : undefined;
      const temperature = typeof window !== "undefined" && localStorage.getItem("astra_ai_temperature") ? parseFloat(localStorage.getItem("astra_ai_temperature")!) : 0.7;
      const tone = typeof window !== "undefined" ? localStorage.getItem("astra_ai_tone") || "friendly" : "friendly";
      const customInstructions = typeof window !== "undefined" ? localStorage.getItem("astra_ai_custom_instructions") || undefined : undefined;
      const showReasoning = typeof window !== "undefined" ? localStorage.getItem("astra_ai_show_reasoning") !== "false" : true;

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: apiMessages,
          preferredProvider: selectedProvider,
          preferredModel: selectedModel,
          focusAgent: activeFocusAgent || undefined,
          customGroqKey,
          customOpenRouterKey,
          customAgentKey,
          temperature,
          tone,
          customInstructions,
          showReasoning,
        }),
      });

      if (!res.ok) {
        throw new Error(`API returned ${res.status}: ${res.statusText}`);
      }

      const agentTitle = res.headers.get("X-Agent-Title") || undefined;
      const rawTotalTokens = parseInt(res.headers.get("X-Total-Tokens") || "0", 10);
      const respProvider = res.headers.get("X-Provider") || selectedProvider;
      const respAgent = res.headers.get("X-Agent") || "";

      // Fallback estimate if API response didn't supply usage (e.g. mock or fast route)
      const estimatedPromptTokens = Math.max(1, Math.ceil(promptToSend.length / 4));
      const effectiveTotalTokens = rawTotalTokens > 0 ? rawTotalTokens : (estimatedPromptTokens + 120);

      setTelemetryData((prev) => {
        // Guarantee daily quota is refreshed if UTC day crossed before adding new tokens
        const { data: baseTelemetry } = checkAndResetDailyTelemetry(prev);

        let agentKey: "coder" | "researcher" | "summarizer" | "supervisor" = "supervisor";
        if (activeFocusAgent) {
          agentKey = activeFocusAgent;
        } else if (respAgent.toLowerCase().includes("engineer") || respAgent.toLowerCase().includes("coder")) {
          agentKey = "coder";
        } else if (respAgent.toLowerCase().includes("research")) {
          agentKey = "researcher";
        } else if (respAgent.toLowerCase().includes("summar")) {
          agentKey = "summarizer";
        }

        let providerKey: "groq" | "openrouter" | "custom" = "groq";
        if (respProvider === "openrouter") providerKey = "openrouter";
        else if (respProvider === "custom") providerKey = "custom";

        const currentAgent = baseTelemetry.agents[agentKey] || { tokens: 0, prompts: 0, name: agentKey };
        const updated: AgentTelemetryData = {
          ...baseTelemetry,
          totalTokensUsed: baseTelemetry.totalTokensUsed + effectiveTotalTokens,
          promptsCount: baseTelemetry.promptsCount + 1,
          agents: {
            ...baseTelemetry.agents,
            [agentKey]: {
              ...currentAgent,
              tokens: currentAgent.tokens + effectiveTotalTokens,
              prompts: currentAgent.prompts + 1,
            },
          },
          providers: {
            ...baseTelemetry.providers,
            [providerKey]: (baseTelemetry.providers[providerKey] || 0) + effectiveTotalTokens,
          },
        };

        if (typeof window !== "undefined") {
          localStorage.setItem("astra_agent_telemetry", JSON.stringify(updated));
        }

        return updated;
      });

      // Add empty assistant response to stream into
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "", agentTitle },
      ]);

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      if (!reader) throw new Error("No readable stream available");

      let accumulatedText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        accumulatedText += chunk;

        setMessages((prev) => {
          const updated = [...prev];
          const lastIndex = updated.length - 1;
          if (lastIndex >= 0 && updated[lastIndex].role === "assistant") {
            updated[lastIndex] = {
              ...updated[lastIndex],
              content: accumulatedText,
            };
          }
          return updated;
        });
      }
    } catch (err: unknown) {
      const error = err as { message?: string };
      console.error("Streaming error:", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `⚠️ Error: ${error.message || "Failed to generate response."}`,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  const isDark = theme === "dark";


  // Sidebar: Distinct frosted glass panel from sidebarglass.css (blur 32px + specular lines)
  const sidebarGlass = "sidebar-glass-theme";

  // Search/Prompt bar: Elevated glowing glassmorphic card (from glass.css)
  const promptCardBg = "glass-card-theme";

  // Static chips (decorative, frosted glass pills)
  const chipGlass = "chip-glass-theme";

  // 3 Feature Cards styling (glassmorphism from glass.css)
  const featureCardClass =
    "p-3 md:p-3.5 rounded-2xl transition-all duration-300 text-left select-none cursor-default glass-card-theme";

  return (
    <div
      id="app-root"
      suppressHydrationWarning
      className="flex h-[100dvh] w-full overflow-hidden font-sans relative"
    >
      {/* Global Saved Toast Notification (persists across sub-modal -> Account & Settings return) */}
      {globalSavedToast && (
        <div
          className={`fixed top-3 left-1/2 -translate-x-1/2 z-[9999999] flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border backdrop-blur-2xl shadow-2xl transition-all animate-in fade-in slide-in-from-top-3 duration-200 max-w-[calc(100vw-24px)] w-max pointer-events-none ${
            isDark
              ? "bg-emerald-950/90 border-emerald-400/40 text-emerald-100 shadow-emerald-950/60"
              : "bg-emerald-50/95 border-emerald-500/35 text-emerald-900 shadow-emerald-500/20"
          }`}
          role="status"
          aria-live="polite"
        >
          <span className="w-6 h-6 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
            <CheckmarkCircle01Icon size={15} />
          </span>
          <span className="text-xs font-medium leading-snug">{globalSavedToast}</span>
        </div>
      )}

      {/* Mobile Sidebar Backdrop Overlay (tap outside to close) */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm md:hidden animate-in fade-in-0 duration-200"
          onClick={closeSidebarUi}
          aria-hidden="true"
        />
      )}

      {/* 🔮 Ambient Purple Aura Background Layer (from purple.css) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <div
          className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full blur-[140px] opacity-40 transition-all duration-700 aura-blob-1"
        />
        <div
          className="absolute -bottom-40 -left-40 w-[650px] h-[650px] rounded-full blur-[160px] opacity-35 transition-all duration-700 aura-blob-2"
        />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] rounded-full blur-[180px] aura-blob-3"
        />
      </div>

      {/* 1. Left Glassmorphic Sidebar */}
      <aside
        className={`fixed md:relative inset-y-0 left-0 z-40 shrink-0 flex flex-col justify-between w-72 md:w-64 transition-all duration-300 ease-in-out pb-safe pt-safe ${sidebarGlass} ${
          isSidebarOpen
            ? "translate-x-0 shadow-2xl opacity-100 visible"
            : "-translate-x-full md:-ml-64 shadow-none opacity-0 invisible pointer-events-none"
        }`}
      >
        <div className="flex flex-col p-3 space-y-3">
          {/* Brand & Collapse Button */}
          <div className="flex items-center justify-between px-2 py-1">
            <div className="flex items-center gap-2.5">
              <AstraAvatar
                size={28}
                animation={isLoading ? "thinking" : "idle"}
                className="select-none flex-shrink-0 drop-shadow-sm"
              />
              <span className="font-semibold text-base tracking-tight select-none">Astra AI</span>
            </div>
            <button
              onClick={closeSidebarUi}
              className="min-w-[40px] min-h-[40px] md:min-w-0 md:min-h-0 p-1.5 rounded-xl md:rounded-lg opacity-80 hover:opacity-100 transition hover:bg-white/10 flex items-center justify-center cursor-pointer"
              title="Close sidebar"
              aria-label="Close sidebar"
            >
              <PanelLeftCloseGlassIcon size={22} />
            </button>
          </div>

          {/* Search Chats Input */}
          <div className="relative">
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Search chats"
              className="w-full px-3 py-2 md:py-1.5 pl-8 rounded-xl text-base md:text-xs border outline-none transition sidebar-search-input"
            />
            <svg
              className="w-3.5 h-3.5 absolute left-2.5 top-3 md:top-2.5 opacity-50"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <circle cx="11" cy="11" r="7" strokeWidth="2" />
              <path strokeLinecap="round" strokeWidth="2" d="M21 21l-4.35-4.35" />
            </svg>
            <span className="hidden md:inline absolute right-2.5 top-2 text-[10px] opacity-40 font-mono">⌘</span>
          </div>

          {/* Quick Action: New Chat */}
          <div className="pt-1">
            <button
              onClick={handleNewChat}
              onMouseEnter={() => sidebarNewChatIconRef.current?.startAnimation()}
              onMouseLeave={() => sidebarNewChatIconRef.current?.stopAnimation()}
              className="flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl text-xs font-medium transition shadow-sm sidebar-newchat-btn cursor-pointer"
            >
              <SquarePenIcon ref={sidebarNewChatIconRef} size={16} duration={0.7} color={accentColor} />
              <span>New Chat</span>
            </button>
          </div>

          {/* Recent Sessions List */}
          <div className="flex flex-col space-y-1 pt-3 flex-1 overflow-y-auto max-h-[calc(100vh-320px)] no-scrollbar">
            <div className="flex items-center justify-between px-2 select-none min-h-[22px] mb-1">
              <span className="text-[10px] font-bold tracking-wider uppercase opacity-50">
                Recent Sessions {sessions.length > 0 && `(${sessions.length})`}
              </span>
              {sessions.length > 0 && (
                <ClearHistoryDropdown onClearAll={handleClearAllSessions} isDark={isDark} accentColor={accentColor} />
              )}
            </div>

            {!isMounted ? (
              <SidebarSessionSkeleton />
            ) : sessions.filter((s) => !searchFilter || s.title.toLowerCase().includes(searchFilter.toLowerCase())).length === 0 ? (
              <div className="px-3 py-2 text-xs opacity-50 select-none flex items-center gap-2">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                <span>No conversation yet</span>
              </div>
            ) : (
              sessions
                .filter((s) => !searchFilter || s.title.toLowerCase().includes(searchFilter.toLowerCase()))
                .sort((a, b) => {
                  if (a.isPinned && !b.isPinned) return -1;
                  if (!a.isPinned && b.isPinned) return 1;
                  return (b.updatedAt || 0) - (a.updatedAt || 0);
                })
                .map((session) => {
                  const isActive = activeSessionId === session.id;
                  return (
                    <div
                      key={session.id}
                      onClick={() => handleSelectSession(session)}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setContextMenu({
                          sessionId: session.id,
                          x: e.clientX,
                          y: e.clientY,
                          isPinned: Boolean(session.isPinned),
                        });
                      }}
                      style={
                        isActive
                          ? isDark
                            ? {
                                backgroundColor: `${accentColor}22`,
                                borderColor: `${accentColor}55`,
                              }
                            : {
                                borderColor: `${accentColor}66`,
                              }
                          : undefined
                      }
                      className={`group flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium cursor-pointer transition-all duration-150 border ${
                        isActive
                          ? isDark
                            ? "text-white shadow-xs"
                            : "bg-white text-slate-950 shadow-xs font-semibold"
                          : isDark
                          ? "border-transparent hover:bg-white/5 text-zinc-300/80 hover:text-white"
                          : "border-transparent hover:bg-white/50 text-slate-800/80 hover:text-slate-950"
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-1 mr-1.5">
                        {session.isPinned ? (
                          <svg
                            className="w-3.5 h-3.5 shrink-0 animate-in fade-in-0 duration-200"
                            style={{ color: accentColor }}
                            fill="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <title>Pinned chat</title>
                            <path d="M5 5a2 2 0 012-2h10a2 2 0 012 2v2a2 2 0 01-.586 1.414L16 11v6l2 2v1H6v-1l2-2v-6L5.586 8.414A2 2 0 015 7V5z" />
                          </svg>
                        ) : (
                          <svg
                            className={`w-3.5 h-3.5 shrink-0 ${isActive ? "" : "opacity-50"}`}
                            style={isActive ? { color: accentColor } : undefined}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                          </svg>
                        )}

                        {editingSessionId === session.id ? (
                          <input
                            type="text"
                            value={editingTitle}
                            onChange={(e) => setEditingTitle(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") handleSaveRename(session.id);
                              if (e.key === "Escape") setEditingSessionId(null);
                            }}
                            onBlur={() => handleSaveRename(session.id)}
                            onClick={(e) => e.stopPropagation()}
                            autoFocus
                            style={{ borderColor: accentColor }}
                            className="w-full bg-white/10 dark:bg-black/40 px-1.5 py-0.5 rounded text-xs outline-none border text-white"
                          />
                        ) : (
                          <span className="truncate">{session.title}</span>
                        )}
                      </div>

                      {/* Right-hand Action Buttons: 3-dots Menu (always visible on mobile touch) + Quick Trash */}
                      <div className="flex items-center gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            const rect = e.currentTarget.getBoundingClientRect();
                            setContextMenu({
                              sessionId: session.id,
                              x: rect.right + 4,
                              y: rect.top,
                              isPinned: Boolean(session.isPinned),
                            });
                          }}
                          className="opacity-75 md:opacity-0 md:group-hover:opacity-70 hover:!opacity-100 p-1.5 md:p-1 rounded-md transition-opacity cursor-pointer hover:bg-white/10"
                          title="More options (Pin, Rename, Delete)"
                        >
                          <EllipsisVerticalIcon size={15} duration={0.6} className="opacity-80" />
                        </button>

                        <button
                          type="button"
                          onClick={(e) => handleDeleteSession(e, session.id)}
                          className="hidden md:block opacity-0 group-hover:opacity-60 hover:!opacity-100 p-1 rounded-md transition-opacity cursor-pointer shrink-0 hover:bg-red-500/10"
                          title="Delete chat"
                        >
                          <svg className="w-3.5 h-3.5 text-red-400 hover:text-red-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  );
                })
            )}
          </div>
        </div>

        {/* Sidebar Footer: Account & Settings */}
        <div
          style={isDark ? { borderColor: `${accentColor}26` } : undefined}
          className={`p-3 border-t ${isDark ? "" : "border-purple-200/40"}`}
        >
          <AccountSettingsDropdown
            isDark={isDark}
            accentColor={accentColor}
            userName={userName}
            userDomain={userDomain}
            isOpen={isAccountMenuOpen}
            onOpenChange={handleAccountMenuOpenChange}
            onOpenProfile={() => openSubModal("profile", true)}
            onOpenApiKeys={() => openSubModal("api-keys", true)}
            onOpenResponseSettings={() => openSubModal("response", true)}
            onOpenPersonalization={() => openSubModal("personalization", true)}
            onOpenShortcuts={() => openSubModal("shortcuts", true)}
            onOpenUsage={() => openSubModal("usage", true)}
          />
        </div>
      </aside>

      {/* 2. Main Work Area (Chat + Split Live Canvas) */}
      <div
        ref={workAreaRef}
        className="flex-1 flex flex-row h-full relative overflow-hidden z-10"
      >
        {/* Left Column: Chat Area (Adjusts width when canvas is open) */}
        <div
          className={`flex flex-col h-full relative overflow-hidden min-w-0 ${
            isDraggingSplitter
              ? "transition-none select-none pointer-events-none"
              : "transition-[width] duration-200"
          }`}
          style={{
            width: isCanvasOpen && activeArtifact ? `calc(${splitWidthPercent}% - 6px)` : "100%",
          }}
        >
        {/* Top Header (Floating, touch-ready on mobile & crisp on desktop) */}
        <header className="flex items-center justify-between px-3 sm:px-4 py-2.5 sm:py-3 pt-safe bg-transparent z-20 shrink-0">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            {!isSidebarOpen && (
              <button
                onClick={openSidebarUi}
                className="min-w-[40px] min-h-[40px] sm:min-w-0 sm:min-h-0 p-2 sm:p-1.5 rounded-xl backdrop-blur-md transition header-open-btn flex items-center justify-center cursor-pointer"
                title="Open sidebar"
                aria-label="Open sidebar"
              >
                <PanelLeftOpenGlassIcon size={22} />
              </button>
            )}

            {/* Mobile Only: Compact Select Model Dropdown (replaces Astra AI chip on phone) */}
            <MobileModelDropdown
              selectedProvider={selectedProvider}
              selectedModel={selectedModel}
              onSelect={(provider, modelId) => {
                setSelectedProvider(provider);
                setSelectedModel(modelId);
              }}
              isDark={isDark}
              hasCustomAgentKey={hasCustomAgentKey}
              accentColor={accentColor}
            />

            {/* Desktop Only: Model / Assistant Indicator (Interactive animated Bot badge) */}
            <div
              onMouseEnter={() => botIconRef.current?.startAnimation()}
              onMouseLeave={() => botIconRef.current?.stopAnimation()}
              className={`hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl backdrop-blur-md text-xs font-semibold select-none cursor-default group transition-all duration-200 ${chipGlass}`}
            >
              <BotIcon
                ref={botIconRef}
                size={16}
                duration={1}
                color={isDark ? "#a78bfa" : "#7c3aed"}
                className="flex-shrink-0 transition-transform duration-300 group-hover:scale-110"
              />
              <span>Astra AI Assistant</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Quick Mobile Re-Open Canvas Button when an artifact exists */}
            {activeArtifact && !isCanvasOpen && (
              <button
                type="button"
                onClick={openCanvasUi}
                className={`lg:hidden inline-flex items-center gap-1.5 h-9 px-2.5 rounded-xl text-xs font-semibold border backdrop-blur-md transition cursor-pointer ${chipGlass}`}
                style={{ borderColor: `${accentColor}45`, color: isDark ? "#e9d5ff" : "#581c87" }}
                title="Open Artifact Preview"
              >
                <EyeIcon size={15} duration={0.7} />
                <span>Canvas</span>
              </button>
            )}

            {/* Quick Mobile New Chat Button (ChatGPT / Claude Style) */}
            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleNewChat}
                onMouseEnter={() => headerNewChatIconRef.current?.startAnimation()}
                onMouseLeave={() => headerNewChatIconRef.current?.stopAnimation()}
                className={`md:hidden min-w-[40px] min-h-[40px] p-2 rounded-xl backdrop-blur-md transition flex items-center justify-center cursor-pointer ${chipGlass}`}
                title="New Chat"
                aria-label="New Chat"
              >
                <SquarePenIcon ref={headerNewChatIconRef} size={18} duration={0.7} />
              </button>
            )}

            {/* Morphing Glass Theme Toggle with Animated Sun/Moon Icons */}
            <button
              onClick={toggleTheme}
              className="theme-toggle-btn min-w-[40px] min-h-[40px] sm:min-w-0 sm:min-h-0"
              title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
              aria-label="Toggle theme"
            >
              <span className="theme-toggle-icon dark-only">
                <SunMediumIcon size={18} duration={0.8} />
              </span>
              <span className="theme-toggle-icon light-only">
                <MoonIcon size={18} duration={0.8} />
              </span>
            </button>
          </div>
        </header>

        {/* 3. Messages Feed OR Axora-Style Centered Hero Screen */}
        <div
          ref={chatScrollRef}
          onScroll={(e) => {
            const el = e.currentTarget;
            const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
            setShowScrollToBottom(distanceFromBottom > 160);
          }}
          className={`flex-1 px-4 sm:px-6 flex flex-col relative ${
            messages.length === 0
              ? "overflow-y-auto md:overflow-hidden chat-scrollbar md:no-scrollbar"
              : "overflow-y-auto chat-scrollbar"
          }`}
        >
          {messages.length === 0 ? (
            /* STATE A: Centered Hero Screen on Desktop, Generous Breathing Space + Thumb-Zone Prompt Bar on Mobile/Tablet */
            <div className="min-h-full flex flex-col items-center justify-between md:justify-center md:my-auto w-full max-w-3xl mx-auto px-0.5 sm:px-2 pt-4 pb-6 pb-safe md:py-6">
              {/* Upper Section: Luminous 3D Orb + Dynamic Greeting (Generous top breathing space on mobile) */}
              <div className="flex flex-col items-center justify-center text-center select-none my-auto py-6 sm:py-8 md:my-0 md:py-0 md:mb-6">
                {/* Fluid Dynamic WebGL Orb (Compact on phones, grand on desktop) */}
                <div className="relative mb-3 flex items-center justify-center select-none">
                  <div
                    className="absolute w-24 h-24 sm:w-28 sm:h-28 md:w-36 md:h-36 rounded-full blur-2xl pointer-events-none opacity-40 transition-all duration-700 orb-ambient-glow"
                    style={{
                      background: `radial-gradient(circle, ${accentColor} 0%, ${accentColor}60 45%, transparent 75%)`,
                    }}
                  />

                  <GlassOrb
                    size={isMobile ? 96 : 140}
                    color={accentColor}
                    className="shadow-xl"
                  />
                </div>

                <h1 suppressHydrationWarning className="text-[22px] sm:text-[26px] md:text-3xl font-semibold tracking-tight mb-1.5">
                  {greeting}, {userName}.
                </h1>
                <p className="text-[13px] sm:text-sm md:text-base font-normal opacity-75">
                  How can I help you today?
                </p>
              </div>

              {/* Lower Section: Floating Prompt Bar + Chips + Compact 2x2 Feature Cards with Clean Bottom Cushion */}
              <div className="w-full mt-auto md:mt-0 pb-3 sm:pb-6 md:pb-6">
                {/* Small Header Container ABOVE Prompt Bar (Focus Agent on left, Token Usage Badge on right) */}
                <div className="flex items-center justify-between gap-2 px-1.5 mb-2.5 select-none w-full min-w-0">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    {activeFocusAgent ? (
                      <>
                        <div
                          className={`inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full text-xs font-semibold cursor-pointer transition-all border shrink-0 ${
                            isDark
                              ? FOCUS_AGENTS_CONFIG[activeFocusAgent].badgeDark
                              : FOCUS_AGENTS_CONFIG[activeFocusAgent].badgeLight
                          }`}
                          onClick={() => setActiveFocusAgent(null)}
                          title="Click to remove preset agent"
                        >
                          {FOCUS_AGENTS_CONFIG[activeFocusAgent].icon}
                          <span className="text-[11px] font-semibold">{FOCUS_AGENTS_CONFIG[activeFocusAgent].label}</span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveFocusAgent(null);
                            }}
                            className="ml-1 opacity-60 hover:opacity-100 hover:scale-125 transition-all text-[11px] leading-none"
                            title="Remove focus agent"
                          >
                            ✕
                          </button>
                        </div>

                        <span
                          className={`text-[11px] font-medium transition-colors truncate ${
                            isDark
                              ? FOCUS_AGENTS_CONFIG[activeFocusAgent].textColorDark
                              : FOCUS_AGENTS_CONFIG[activeFocusAgent].textColorLight
                          }`}
                        >
                          {FOCUS_AGENTS_CONFIG[activeFocusAgent].title}
                        </span>
                      </>
                    ) : (
                      <>
                        <div
                          className={`inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full text-xs font-medium cursor-default shrink-0 ${chipGlass}`}
                        >
                          <AtSignIcon />
                          <span className="text-[10px]">Focus Agent</span>
                        </div>

                        <span className="text-[11px] font-medium cursor-default transition-colors supervisor-text truncate">
                          Astra Multi-Agent Supervisor
                        </span>
                      </>
                    )}
                  </div>

                  {/* Token Usage Badge placed in Right Corner of Small Container */}
                  <TokenUsageBadge
                    percentage={Math.max(
                      0,
                      Math.min(
                        100,
                        Math.round(
                          ((telemetryData.dailyQuota - telemetryData.totalTokensUsed) /
                            telemetryData.dailyQuota) *
                            100
                        )
                      )
                    )}
                    totalTokensUsed={telemetryData.totalTokensUsed}
                    dailyQuota={telemetryData.dailyQuota}
                    isDark={isDark}
                    accentColor={accentColor}
                    onClick={() => openSubModal("usage", false)}
                  />
                </div>

                {/* 1. Main Prompt Bar Container */}
                <div
                  className={`w-full rounded-[22px] p-3.5 sm:p-4 md:p-3.5 transition-all mb-3.5 sm:mb-4 ${promptCardBg}`}
                >
                  {/* Uploaded File Attachments Preview (Composer Attachments) */}
                  <PromptAttachments
                    files={attachedFiles}
                    onRemove={handleFileRemove}
                    isDark={isDark}
                    accentColor={accentColor}
                  />

                  {/* Textarea (16px on mobile to prevent browser auto-zoom) */}
                  <textarea
                    ref={textareaRef}
                    value={input}
                    onChange={handleInput}
                    onKeyDown={handleKeyDown}
                    rows={2}
                    placeholder="Message Astra AI or ask anything..."
                    className="w-full bg-transparent resize-none outline-none text-base md:text-sm leading-relaxed py-1 px-1 transition-colors duration-200 prompt-textarea"
                  />

                  {/* Bottom Controls Row: Paperclip on Left, ModelPicker + Send on Right */}
                  <div className="flex items-center justify-between pt-3 border-t prompt-bottom-border">
                    {/* Left: Interactive Paperclip Attach Button */}
                    <div className="flex items-center gap-2">
                      <button
                        ref={paperclipBtnRef}
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setActiveTrigger("hero");
                          toggleFileUploadUi();
                        }}
                        className={`relative p-2.5 sm:p-1.5 rounded-full transition-all duration-200 cursor-pointer ${chipGlass} ${
                          attachedFiles.length > 0 ? "ring-2 ring-purple-400 bg-purple-500/20" : ""
                        }`}
                        title={
                          attachedFiles.length > 0
                            ? `${attachedFiles.length} file(s) attached - click to view`
                            : "Attach documents or files"
                        }
                      >
                        <PaperclipIcon />
                        {attachedFiles.length > 0 && (
                          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-purple-600 text-white text-[9px] font-bold flex items-center justify-center shadow-sm">
                            {attachedFiles.length}
                          </span>
                        )}
                      </button>
                    </div>

                    {/* Right: ModelPicker (Desktop Only; hidden on mobile since top bar handles model select) + Send Pill Button */}
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="hidden md:block">
                        <ModelPicker
                          selectedProvider={selectedProvider}
                          selectedModel={selectedModel}
                          onSelect={(provider, modelId) => {
                            setSelectedProvider(provider);
                            setSelectedModel(modelId);
                          }}
                          isDark={isDark}
                          hasCustomAgentKey={hasCustomAgentKey}
                          accentColor={accentColor}
                        />
                      </div>

                      {/* Submit Pill Button (FUNCTIONAL: Only clicking this sends the typed prompt) */}
                      <button
                        onClick={() => handleSubmit()}
                        onMouseEnter={() => {
                          if ((input.trim() || attachedFiles.length > 0) && !isLoading) {
                            heroSendIconRef.current?.startAnimation();
                          }
                        }}
                        onMouseLeave={() => {
                          heroSendIconRef.current?.stopAnimation();
                        }}
                        disabled={(!input.trim() && attachedFiles.length === 0) || isLoading}
                        style={
                          (input.trim() || attachedFiles.length > 0) && !isLoading
                            ? {
                                background: `linear-gradient(135deg, ${accentColor} 0%, ${accentColor}dd 100%)`,
                                boxShadow: `0 4px 18px ${accentColor}55`,
                              }
                            : undefined
                        }
                        className={`w-9 h-9 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all flex-shrink-0 ${
                          (input.trim() || attachedFiles.length > 0) && !isLoading
                            ? "text-white hover:scale-105 cursor-pointer"
                            : isDark
                            ? "bg-white/10 text-white/30 cursor-not-allowed"
                            : "bg-white/40 text-purple-900/40 border border-white/50 cursor-not-allowed"
                        }`}
                        title="Send prompt"
                      >
                        <ArrowUpIcon
                          ref={heroSendIconRef}
                          size={16}
                          duration={0.8}
                          color={
                            (input.trim() || attachedFiles.length > 0) && !isLoading
                              ? "#ffffff"
                              : isDark
                              ? "rgba(255, 255, 255, 0.3)"
                              : "rgba(88, 28, 135, 0.4)"
                          }
                        />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Suggestion Chips Below Prompt Bar (Screenshot 4 - Framer Style) */}
                <div className="flex items-center justify-center gap-2 sm:gap-2.5 flex-wrap mb-4 sm:mb-5 select-none">
                  <button
                    type="button"
                    onClick={() =>
                      handleChipClick(
                        "Search the web for recent advancements in AI agent architecture and summarize",
                        "researcher"
                      )
                    }
                    className={`inline-flex items-center gap-1.5 h-8 sm:h-7 px-3.5 rounded-full text-xs font-medium cursor-pointer transition-all duration-200 shadow-xs hover:scale-105 active:scale-95 ${chipGlass} hover:border-blue-400/50 hover:bg-blue-500/10`}
                  >
                    <svg className="w-3.5 h-3.5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <circle cx="10.5" cy="10.5" r="6.5" strokeWidth="2" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 16l4 4" />
                    </svg>
                    <span>Search the web</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleChipClick(
                        "Write a clean, production-ready TypeScript API handler with validation and types",
                        "coder"
                      )
                    }
                    className={`inline-flex items-center gap-1.5 h-8 sm:h-7 px-3.5 rounded-full text-xs font-medium cursor-pointer transition-all duration-200 shadow-xs hover:scale-105 active:scale-95 ${chipGlass} hover:border-purple-400/50 hover:bg-purple-500/10`}
                  >
                    <CodeGlassIcon size={15} className="text-purple-400 shrink-0" />
                    <span>Write code</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleChipClick(
                        "Please synthesize and summarize this information into key executive bullet points",
                        "summarizer"
                      )
                    }
                    className={`inline-flex items-center gap-1.5 h-8 sm:h-7 px-3.5 rounded-full text-xs font-medium cursor-pointer transition-all duration-200 shadow-xs hover:scale-105 active:scale-95 ${chipGlass} hover:border-amber-400/50 hover:bg-amber-500/10`}
                  >
                    <AnnotationGlassIcon
                      size={15}
                      className={`shrink-0 ${isDark ? "text-amber-400" : ""}`}
                    />
                    <span>Summarize</span>
                  </button>
                </div>

                {/* 2. Three Feature Cards (2x2 compact grid on mobile & portrait tablet, 3-col on desktop) */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-3 w-full">
                  {/* Card 1: Multi-Agent Squad */}
                  <div
                    onMouseEnter={() => squadIconRef.current?.startAnimation()}
                    onMouseLeave={() => squadIconRef.current?.stopAnimation()}
                    className={`${featureCardClass} p-3 sm:p-3.5`}
                  >
                    <div className="flex items-center justify-between gap-1.5 mb-1.5">
                      <h3 className="font-semibold text-xs sm:text-[13px] md:text-sm truncate">
                        Multi-Agent Squad
                      </h3>
                      <div className="feature-icon-box feature-icon-purple" aria-hidden="true">
                        <UsersIcon
                          ref={squadIconRef}
                          size={14}
                          duration={1}
                          color={isDark ? "#d8b4fe" : "#7c3aed"}
                        />
                      </div>
                    </div>
                    <p className="md:hidden text-[11px] sm:text-xs leading-relaxed card-description">
                      5 specialist agents for coding, research, docs & summaries.
                    </p>
                    <p className="hidden md:block text-[11px] leading-relaxed card-description">
                      5 specialized autonomous agents for coding, web research, document analysis, summarization, and natural conversation.
                    </p>
                  </div>

                  {/* Card 2: 3-Tier LLM Cascade */}
                  <div
                    onMouseEnter={() => cascadeIconRef.current?.startAnimation()}
                    onMouseLeave={() => cascadeIconRef.current?.stopAnimation()}
                    className={`${featureCardClass} p-3 sm:p-3.5`}
                  >
                    <div className="flex items-center justify-between gap-1.5 mb-1.5">
                      <h3 className="font-semibold text-xs sm:text-[13px] md:text-sm truncate">
                        Fail-Safe Cascade
                      </h3>
                      <div className="feature-icon-box feature-icon-amber" aria-hidden="true">
                        <ZapIcon
                          ref={cascadeIconRef}
                          size={14}
                          duration={1}
                          color={isDark ? "#fde047" : "#d97706"}
                        />
                      </div>
                    </div>
                    <p className="md:hidden text-[11px] sm:text-xs leading-relaxed card-description">
                      Auto-failover across Groq ➔ OpenRouter ➔ Local Ollama.
                    </p>
                    <p className="hidden md:block text-[11px] leading-relaxed card-description">
                      Uninterrupted intelligence with automated failover transitioning seamlessly across Groq ➔ OpenRouter ➔ Local Offline Ollama.
                    </p>
                  </div>

                  {/* Card 3: Autonomous Live Tools */}
                  <div
                    onMouseEnter={() => toolsIconRef.current?.startAnimation()}
                    onMouseLeave={() => toolsIconRef.current?.stopAnimation()}
                    className={`${featureCardClass} col-span-2 md:col-span-1 p-3 sm:p-3.5`}
                  >
                    <div className="flex items-center justify-between gap-1.5 mb-1.5">
                      <h3 className="font-semibold text-xs sm:text-[13px] md:text-sm truncate">
                        Autonomous Tools
                      </h3>
                      <div className="feature-icon-box feature-icon-cyan" aria-hidden="true">
                        <WrenchIcon
                          ref={toolsIconRef}
                          size={14}
                          duration={1}
                          color={isDark ? "#67e8f9" : "#0891b2"}
                        />
                      </div>
                    </div>
                    <p className="md:hidden text-[11px] sm:text-xs leading-relaxed card-description">
                      Live web search via Tavily, timezone clock, calculator & dataset analysis.
                    </p>
                    <p className="hidden md:block text-[11px] leading-relaxed card-description">
                      Autonomous tool-calling loop executing live web search with Tavily, real-time timezone clock, calculator, and dataset analysis.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* STATE B: Active Conversation Stream */
            <div
              className={`w-full max-w-3xl mx-auto pt-6 pb-14 ${
                fontDensity === "compact"
                  ? "space-y-3.5"
                  : fontDensity === "spacious"
                  ? "space-y-8"
                  : "space-y-6"
              }`}
            >
              {isSessionLoading ? (
                <ChatHistorySkeleton isDark={isDark} />
              ) : (
                messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
                  >
                    {/* Active Agent Badge */}
                    {msg.role === "assistant" && msg.agentTitle && (
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold mb-1.5 ml-1" style={{ color: accentColor }}>
                        <Bot
                          animateOnHover
                          animate={isLoading && idx === messages.length - 1}
                          size={15}
                          color={accentColor}
                        />
                        <span>{msg.agentTitle}</span>
                      </div>
                    )}

                    {/* Attached Files Visual Cards (PDF, Image, Doc) */}
                    {msg.attachments && msg.attachments.length > 0 && (
                      <div className="mb-2 max-w-[88%] md:max-w-[82%]">
                        <MessageAttachments
                          attachments={msg.attachments}
                          isDark={isDark}
                          accentColor={accentColor}
                        />
                      </div>
                    )}

                    {/* Message Bubble */}
                    {msg.content && (
                      <div
                        style={
                          msg.role === "user"
                            ? {
                                background: `linear-gradient(135deg, ${accentColor} 0%, ${accentColor}dd 100%)`,
                                boxShadow: `0 6px 20px ${accentColor}35`,
                              }
                            : undefined
                        }
                        className={`max-w-[94%] sm:max-w-[85%] md:max-w-[82%] rounded-2xl ${
                          fontDensity === "compact"
                            ? "px-3.5 py-2 text-[13px] leading-snug"
                            : fontDensity === "spacious"
                            ? "px-5 py-4 text-[15px] leading-loose"
                            : "px-4 py-3 text-sm leading-relaxed"
                        } ${
                          msg.role === "user"
                            ? "text-white rounded-br-sm whitespace-pre-wrap"
                            : `${
                                isDark
                                  ? "bg-gradient-to-br from-white/[0.10] via-white/[0.045] to-[#1a1c20]/85 border-white/15 text-[#f4f4f6] shadow-[0_10px_28px_rgba(0,0,0,0.42),inset_0_1px_0_rgba(255,255,255,0.2)]"
                                  : "bg-white/80 border-purple-200/80 text-[#251b36]"
                              } border backdrop-blur-md rounded-bl-sm shadow-md`
                        }`}
                      >
                        {msg.role === "assistant" ? (
                          (() => {
                            const artifacts = extractArtifacts(msg.content, idx);
                            if (artifacts.length === 0) {
                              return <div className="whitespace-pre-wrap">{msg.content}</div>;
                            }
                            // Strip code blocks from prose text
                            const cleanText = msg.content
                              .replace(/```[a-zA-Z0-9_-]*\n[\s\S]*?```/g, "")
                              .trim();

                            return (
                              <div className="space-y-2.5">
                                {cleanText && (
                                  <div className="whitespace-pre-wrap leading-relaxed">{cleanText}</div>
                                )}
                                {artifacts.map((art) => (
                                  <ArtifactCard
                                    key={art.id}
                                    artifact={art}
                                    onOpenCanvas={(selected) => {
                                      setActiveArtifact(selected);
                                      openCanvasUi();
                                    }}
                                    isActiveInCanvas={isCanvasOpen && activeArtifact?.id === art.id}
                                    isDark={isDark}
                                    accentColor={accentColor}
                                  />
                                ))}
                              </div>
                            );
                          })()
                        ) : (
                          msg.content
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}

              {isLoading && (
                <div className="flex flex-col items-start gap-2 pt-2 ml-1 animate-in fade-in-0 duration-200">
                  <AgentThinking variant="stars" label="Thinking" tone="accent" />
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Floating Scroll-to-Bottom Pill Button */}
        {messages.length > 0 && showScrollToBottom && (
          <div className="relative flex justify-center pointer-events-none z-20 -mt-12 mb-2">
            <button
              type="button"
              onClick={() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })}
              className={`pointer-events-auto min-w-[40px] min-h-[40px] px-3 py-1.5 rounded-full backdrop-blur-xl border shadow-lg flex items-center gap-1.5 text-xs font-medium transition-all hover:scale-105 active:scale-95 cursor-pointer animate-in fade-in-0 zoom-in-95 duration-200 ${
                isDark
                  ? "bg-[#160d29]/90 border-purple-500/35 text-purple-200 shadow-[0_8px_24px_rgba(0,0,0,0.65)]"
                  : "bg-white/95 border-purple-200 text-purple-900 shadow-[0_8px_24px_rgba(85,45,145,0.18)]"
              }`}
              title="Scroll to latest message"
              aria-label="Scroll to bottom"
            >
              <CircleChevronDownIcon size={18} duration={0.7} />
              <span className="hidden sm:inline">Latest</span>
            </button>
          </div>
        )}

        {/* 4. Bottom Sticky Composer with Glassmorphism (Active Conversation) */}
        {messages.length > 0 && (
          <footer className="px-2.5 pt-1.5 sm:p-4 pb-safe bg-transparent transition-colors shrink-0">
            <div className="max-w-3xl mx-auto shadow-xl">
              {/* Header Above Footer Prompt Bar (Focus Agent on Left, Token Usage Badge on Right) */}
              <div className="flex items-center justify-between gap-2 mb-1.5 px-1 animate-in fade-in-0 duration-150">
                <div className="flex items-center gap-2 min-w-0">
                  {activeFocusAgent ? (
                    <>
                      <div
                        className={`inline-flex items-center gap-1.5 h-5 px-2 rounded-full text-xs font-semibold cursor-pointer border shrink-0 ${
                          isDark
                            ? FOCUS_AGENTS_CONFIG[activeFocusAgent].badgeDark
                            : FOCUS_AGENTS_CONFIG[activeFocusAgent].badgeLight
                        }`}
                        onClick={() => setActiveFocusAgent(null)}
                        title="Click to remove focus agent"
                      >
                        {FOCUS_AGENTS_CONFIG[activeFocusAgent].icon}
                        <span className="text-[10px]">{FOCUS_AGENTS_CONFIG[activeFocusAgent].label}</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveFocusAgent(null);
                          }}
                          className="ml-0.5 opacity-60 hover:opacity-100 text-[10px]"
                        >
                          ✕
                        </button>
                      </div>
                      <span
                        className={`text-[10px] font-medium truncate ${
                          isDark
                            ? FOCUS_AGENTS_CONFIG[activeFocusAgent].textColorDark
                            : FOCUS_AGENTS_CONFIG[activeFocusAgent].textColorLight
                        }`}
                      >
                        {FOCUS_AGENTS_CONFIG[activeFocusAgent].title}
                      </span>
                    </>
                  ) : (
                    <div className="flex items-center gap-1.5 text-[10px] opacity-70 truncate">
                      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: accentColor }} />
                      <span className="truncate">Astra Multi-Agent Supervisor</span>
                    </div>
                  )}
                </div>

                {/* Agent Token Usage Badge placed in Right Corner of Header */}
                <TokenUsageBadge
                  percentage={Math.max(
                    0,
                    Math.min(
                      100,
                      Math.round(
                        ((telemetryData.dailyQuota - telemetryData.totalTokensUsed) /
                          telemetryData.dailyQuota) *
                          100
                      )
                    )
                  )}
                  totalTokensUsed={telemetryData.totalTokensUsed}
                  dailyQuota={telemetryData.dailyQuota}
                  isDark={isDark}
                  accentColor={accentColor}
                  onClick={() => openSubModal("usage", false)}
                />
              </div>

              {/* Main Footer Prompt Bar Box */}
              <div
                className={`w-full rounded-[22px] p-2.5 sm:p-3 transition-all flex flex-col gap-2 ${promptCardBg}`}
              >
                {/* Uploaded File Attachments Preview (Composer Attachments) */}
                <PromptAttachments
                  files={attachedFiles}
                  onRemove={handleFileRemove}
                  isDark={isDark}
                  accentColor={accentColor}
                />

                <div className="flex items-end gap-1.5 sm:gap-2 w-full">
                  {/* Left: Interactive Paperclip button in footer */}
                  <button
                    ref={footerPaperclipBtnRef}
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setActiveTrigger("footer");
                      toggleFileUploadUi();
                    }}
                    className={`h-9 w-9 sm:h-7 sm:w-7 relative rounded-full flex items-center justify-center border flex-shrink-0 transition-all duration-200 cursor-pointer ${chipGlass} ${
                      attachedFiles.length > 0 ? "ring-2 ring-purple-400 bg-purple-500/20" : ""
                    }`}
                    title={
                      attachedFiles.length > 0
                        ? `${attachedFiles.length} file(s) attached`
                        : "Attach documents or files"
                    }
                  >
                    <PaperclipIcon />
                    {attachedFiles.length > 0 && (
                      <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-purple-600 text-white text-[8px] font-bold flex items-center justify-center shadow-sm">
                        {attachedFiles.length}
                      </span>
                    )}
                  </button>

                  {/* Textarea (16px on mobile to prevent browser auto-zoom) */}
                  <textarea
                    ref={textareaRef}
                    value={input}
                    onChange={handleInput}
                    onKeyDown={handleKeyDown}
                    rows={1}
                    placeholder="Ask Astra AI anything..."
                    disabled={isLoading}
                    className={`flex-1 min-w-0 bg-transparent resize-none outline-none text-base md:text-sm leading-relaxed max-h-36 px-1.5 sm:px-2 py-1.5 sm:py-1 transition-colors duration-200 ${
                      isDark
                        ? "text-zinc-100 placeholder:text-zinc-400 placeholder:opacity-90"
                        : "text-[#180f2d] placeholder:text-[#523d70] placeholder:opacity-90 font-medium"
                    }`}
                  />

                  {/* Right: ModelPicker (Desktop Only) + Send Button */}
                  <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                    <div className="hidden md:block">
                      <ModelPicker
                        selectedProvider={selectedProvider}
                        selectedModel={selectedModel}
                        onSelect={(provider, modelId) => {
                          setSelectedProvider(provider);
                          setSelectedModel(modelId);
                        }}
                        isDark={isDark}
                        hasCustomAgentKey={hasCustomAgentKey}
                        accentColor={accentColor}
                      />
                    </div>

                    {/* Submit Button (FUNCTIONAL) */}
                    <button
                      onClick={() => handleSubmit()}
                      onMouseEnter={() => {
                        if ((input.trim() || attachedFiles.length > 0) && !isLoading) {
                          footerSendIconRef.current?.startAnimation();
                        }
                      }}
                      onMouseLeave={() => {
                        footerSendIconRef.current?.stopAnimation();
                      }}
                      disabled={(!input.trim() && attachedFiles.length === 0) || isLoading}
                      style={
                        (input.trim() || attachedFiles.length > 0) && !isLoading
                          ? {
                              background: `linear-gradient(135deg, ${accentColor} 0%, ${accentColor}dd 100%)`,
                              boxShadow: `0 4px 18px ${accentColor}55`,
                            }
                          : undefined
                      }
                      className={`w-9 h-9 sm:w-8 sm:h-8 rounded-full flex-shrink-0 flex items-center justify-center transition-all ${
                        (input.trim() || attachedFiles.length > 0) && !isLoading
                          ? "text-white hover:scale-105 cursor-pointer"
                          : isDark
                          ? "bg-white/10 text-white/30 cursor-not-allowed"
                          : "bg-white/40 text-purple-900/40 border border-white/50 cursor-not-allowed"
                      }`}
                      title="Send prompt"
                    >
                      <ArrowUpIcon
                        ref={footerSendIconRef}
                        size={16}
                        duration={0.8}
                        color={
                          (input.trim() || attachedFiles.length > 0) && !isLoading
                            ? "#ffffff"
                            : isDark
                            ? "rgba(255, 255, 255, 0.3)"
                            : "rgba(88, 28, 135, 0.4)"
                        }
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </footer>
        )}
        </div>

        {/* Desktop Split-Screen Resizable Divider */}
        {isCanvasOpen && activeArtifact && (
          <ResizableDivider
            containerRef={workAreaRef}
            onResize={setSplitWidthPercent}
            isDark={isDark}
            accentColor={accentColor}
            onReset={() => setSplitWidthPercent(54)}
            onDragStateChange={setIsDraggingSplitter}
          />
        )}

        {/* Desktop Split Canvas Column */}
        {isCanvasOpen && activeArtifact && (
          <div
            className={`hidden lg:flex flex-col h-full relative overflow-hidden shrink-0 ${
              isDraggingSplitter
                ? "transition-none select-none pointer-events-none"
                : "transition-[width] duration-200"
            }`}
            style={{ width: `calc(${100 - splitWidthPercent}% - 6px)` }}
          >
            <ArtifactCanvas
              artifact={activeArtifact}
              isOpen={isCanvasOpen}
              onClose={() => setIsCanvasOpen(false)}
              isDark={isDark}
              accentColor={accentColor}
              allArtifacts={currentSessionArtifacts}
              onSelectArtifact={(art) => setActiveArtifact(art)}
            />
          </div>
        )}

        {/* Mobile Full-Screen Artifact Canvas Drawer (< 1024px) */}
        {isCanvasOpen && activeArtifact && (
          <div className="lg:hidden fixed inset-0 z-[1000] bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
            <ArtifactCanvas
              artifact={activeArtifact}
              isOpen={isCanvasOpen}
              onClose={closeCanvasUi}
              isDark={isDark}
              accentColor={accentColor}
              allArtifacts={currentSessionArtifacts}
              onSelectArtifact={(art) => setActiveArtifact(art)}
            />
          </div>
        )}

        {/* File Upload Card Modal (Portaled outside, opens upwards) */}
        <FileUploadCard
          isOpen={isFileUploadOpen}
          onClose={closeFileUploadUi}
          files={attachedFiles}
          onFilesChange={handleFilesChange}
          onFileRemove={handleFileRemove}
          triggerRef={activeTrigger === "hero" ? paperclipBtnRef : footerPaperclipBtnRef}
          isDark={isDark}
          accentColor={accentColor}
        />

        {/* Profile & Identity Modal */}
        <AccountSettingsModal
          isOpen={isProfileModalOpen}
          onClose={dismissSubModalCompletely}
          onBack={isSubModalFromMenu ? () => returnFromSubModal(true) : undefined}
          onSavedSuccess={showSavedToast}
          isDark={isDark}
          accentColor={accentColor}
          onProfileUpdated={(updated) => {
            setUserName(updated.name);
            setUserDomain(updated.role.toLowerCase());
          }}
        />

        {/* Custom API Keys (BYOK) Modal */}
        <ApiKeysModal
          isOpen={isApiKeysModalOpen}
          onClose={dismissSubModalCompletely}
          onBack={isSubModalFromMenu ? () => returnFromSubModal(true) : undefined}
          onSavedSuccess={showSavedToast}
          isDark={isDark}
          accentColor={accentColor}
          onKeysSaved={(keys) => {
            const hasKey = Boolean(keys.customAgentKey && keys.customAgentKey.trim());
            setHasCustomAgentKey(hasKey);
            if (!hasKey && selectedProvider === "custom") {
              setSelectedProvider("groq");
              setSelectedModel("openai/gpt-oss-20b");
            }
          }}
        />

        {/* AI Response Settings Modal */}
        <AiResponseSettingsModal
          isOpen={isResponseSettingsOpen}
          onClose={dismissSubModalCompletely}
          onBack={isSubModalFromMenu ? () => returnFromSubModal(true) : undefined}
          onSavedSuccess={showSavedToast}
          isDark={isDark}
          accentColor={accentColor}
        />

        {/* Personalization / Appearance & Performance Modal */}
        <PersonalizationModal
          isOpen={isPersonalizationModalOpen}
          onClose={dismissSubModalCompletely}
          onBack={isSubModalFromMenu ? () => returnFromSubModal(true) : undefined}
          onSavedSuccess={showSavedToast}
          isDark={isDark}
          onSettingsSaved={(settings) => {
            // Apply Theme
            if (settings.theme === "system") {
              const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
              applyTheme(prefersDark ? "dark" : "light");
            } else {
              applyTheme(settings.theme);
            }
            // Apply Font Density
            setFontDensity(settings.fontDensity);
            // Apply Accent Color
            setAccentColor(settings.accentColor);
            document.documentElement.style.setProperty("--astra-accent", settings.accentColor);
            document.documentElement.style.setProperty("--astra-accent-rgb", hexToRgb(settings.accentColor));
            // Apply Battery Saver
            if (settings.batterySaver) {
              document.documentElement.classList.add("battery-saver");
            } else {
              document.documentElement.classList.remove("battery-saver");
            }
            // Apply User Persona
            setUserName(settings.userName);
            setUserDomain(settings.userDomain);
          }}
        />

        {/* Keyboard Shortcuts (⌘K / Ctrl+K Cheat Sheet) Modal */}
        <KeyboardShortcutsModal
          isOpen={isShortcutsModalOpen}
          onClose={dismissSubModalCompletely}
          onBack={isSubModalFromMenu ? () => returnFromSubModal(true) : undefined}
          isDark={isDark}
          accentColor={accentColor}
        />

        {/* AI Agent Usage & Token Telemetry Modal */}
        <AgentUsageModal
          isOpen={isAgentUsageModalOpen}
          onClose={dismissSubModalCompletely}
          onBack={isSubModalFromMenu ? () => returnFromSubModal(true) : undefined}
          isDark={isDark}
          accentColor={accentColor}
          telemetryData={telemetryData}
          onResetTelemetry={handleResetTelemetry}
          onRefreshTelemetry={handleRefreshTelemetry}
          onOpenApiKeys={() => {
            setIsAgentUsageModalOpen(false);
            setIsApiKeysModalOpen(true);
          }}
        />

        {/* Right-Click & 3-Dots Context Menu for Session Items */}
        <ChatContextMenu
          isOpen={Boolean(contextMenu)}
          position={contextMenu ? { x: contextMenu.x, y: contextMenu.y } : null}
          isPinned={Boolean(contextMenu?.isPinned)}
          onPin={() => {
            if (contextMenu) handleTogglePin(contextMenu.sessionId);
          }}
          onRename={() => {
            if (contextMenu) {
              const sess = sessions.find((s) => s.id === contextMenu.sessionId);
              if (sess) handleStartRename(sess);
            }
          }}
          onDelete={() => {
            if (contextMenu) {
              const fakeEvent = { stopPropagation: () => {} } as React.MouseEvent;
              handleDeleteSession(fakeEvent, contextMenu.sessionId);
            }
          }}
          onClose={() => setContextMenu(null)}
          isDark={isDark}
          accentColor={accentColor}
        />
      </div>
    </div>
  );
}
