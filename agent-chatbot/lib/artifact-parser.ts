export interface Artifact {
  id: string;
  title: string;
  language: string;
  code: string;
  type: "application" | "code" | "svg" | "document";
  previewable: boolean;
  lineCount: number;
}

const PREVIEWABLE_LANGUAGES = new Set([
  "html",
  "htm",
  "svg",
  "jsx",
  "tsx",
  "javascript",
  "js",
  "typescript",
  "ts",
  "css",
]);

/**
 * Extracts title from the code content if commented at the top,
 * or derives a clean human-readable title based on language & content.
 */
function deriveArtifactTitle(code: string, language: string, isSvg: boolean, index: number): string {
  const firstLines = code.slice(0, 400).split("\n").slice(0, 6);

  // 1. Look for explicit title comments: // title: ... or <!-- title: ... --> or /* title: ... */
  for (const line of firstLines) {
    const trimmed = line.trim();
    const titleMatch = trimmed.match(
      /^(?:\/\/|\/\*|<!--|#)\s*(?:title|filename|name|file):\s*(.*?)(?:\*\/|-->)?$/i
    );
    if (titleMatch && titleMatch[1]?.trim()) {
      return titleMatch[1].trim();
    }
  }

  // 2. If SVG, try to detect <title>...</title> or id or name
  if (isSvg) {
    const svgTitleMatch = code.match(/<title>([^<]+)<\/title>/i);
    if (svgTitleMatch && svgTitleMatch[1]?.trim()) {
      const clean = svgTitleMatch[1].trim().toLowerCase().replace(/[^a-z0-9_-]/g, "-");
      return `${clean}.svg`;
    }
    // Check for descriptive classes/ids in SVG
    if (code.includes("glow") || code.includes("card")) {
      return `glowing-card-${index + 1}.svg`;
    }
    return `vector-graphic-${index + 1}.svg`;
  }

  // 3. Detect React component name: export default function ComponentName / function ComponentName
  const componentMatch = code.match(/export\s+default\s+function\s+([A-Za-z0-9_]+)/);
  if (componentMatch && componentMatch[1]) {
    return `${componentMatch[1]}.${language.includes("ts") ? "tsx" : "jsx"}`;
  }

  const funcMatch = code.match(/(?:function|const)\s+([A-Z][A-Za-z0-9_]+)\s*(?:=|\()/);
  if (funcMatch && funcMatch[1]) {
    return `${funcMatch[1]}.${language.includes("ts") ? "tsx" : "jsx"}`;
  }

  // 4. Detect HTML document title
  const htmlTitleMatch = code.match(/<title>([^<]+)<\/title>/i);
  if (htmlTitleMatch && htmlTitleMatch[1]?.trim()) {
    const clean = htmlTitleMatch[1].trim().toLowerCase().replace(/[^a-z0-9_-]/g, "-");
    return `${clean}.html`;
  }

  // 5. Fallback based on language
  const cleanLang = language.toLowerCase();
  if (cleanLang === "html" || cleanLang === "htm") return `interactive-app-${index + 1}.html`;
  if (cleanLang === "svg") return `vector-graphic-${index + 1}.svg`;
  if (cleanLang === "tsx" || cleanLang === "jsx") return `App-${index + 1}.${cleanLang}`;
  if (cleanLang === "typescript" || cleanLang === "ts") return `script-${index + 1}.ts`;
  if (cleanLang === "javascript" || cleanLang === "js") return `script-${index + 1}.js`;
  if (cleanLang === "css") return `styles-${index + 1}.css`;
  if (cleanLang === "json") return `data-${index + 1}.json`;
  if (cleanLang === "python" || cleanLang === "py") return `script-${index + 1}.py`;

  return `${cleanLang.toUpperCase()} Artifact ${index + 1}`;
}

/**
 * Parses markdown code blocks from a message and returns an array of genuine artifacts.
 */
export function extractArtifacts(content: string, messageId: string | number): Artifact[] {
  if (!content || typeof content !== "string") return [];

  const artifacts: Artifact[] = [];
  const codeBlockRegex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
  let match: RegExpExecArray | null;
  let index = 0;

  while ((match = codeBlockRegex.exec(content)) !== null) {
    const rawLang = (match[1] || "text").trim().toLowerCase();
    const rawCode = match[2];
    const trimmedCode = rawCode.trim();
    const lines = trimmedCode.split("\n");

    // Detect SVG: language is svg OR code contains <svg and </svg>
    const containsSvg = trimmedCode.toLowerCase().includes("<svg") && trimmedCode.toLowerCase().includes("</svg>");
    const isSvg = rawLang === "svg" || containsSvg;

    // Detect HTML
    const isHtml = rawLang === "html" || rawLang === "htm" ||
                   trimmedCode.toLowerCase().includes("<!doctype html>") ||
                   trimmedCode.toLowerCase().includes("<html");

    // Detect React
    const isReact = rawLang === "tsx" || rawLang === "jsx" ||
                    trimmedCode.includes("import React") ||
                    trimmedCode.includes("export default function");

    // Quality gate: Ignore trivial 1-4 line snippets unless it is a valid SVG
    if (!isSvg) {
      // If it's a tiny snippet (< 5 lines), ignore it (e.g. bash commands, single tags, import lines)
      if (lines.length < 5) {
        continue;
      }
      // If HTML but lacks substantive structure (< 6 lines or no body/div/script)
      if (isHtml && lines.length < 6 && !trimmedCode.toLowerCase().includes("<body") && !trimmedCode.toLowerCase().includes("<div")) {
        continue;
      }
    }

    const effectiveLang = isSvg ? "svg" : rawLang || (isHtml ? "html" : "text");
    const isPreviewable = isSvg || isHtml || isReact || PREVIEWABLE_LANGUAGES.has(effectiveLang);

    let type: Artifact["type"] = "code";
    if (isSvg) type = "svg";
    else if (isHtml || isReact) type = "application";

    const title = deriveArtifactTitle(trimmedCode, effectiveLang, isSvg, index);
    const id = `art-${messageId}-${index}`;

    artifacts.push({
      id,
      title,
      language: effectiveLang,
      code: rawCode,
      type,
      previewable: isPreviewable,
      lineCount: lines.length,
    });

    index++;
  }

  return artifacts;
}
