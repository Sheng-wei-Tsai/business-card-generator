export type CardThemeId =
  | "executive-obsidian"
  | "swiss-grid"
  | "cyberpunk-hud"
  | "aurora-glass"
  | "terminal-cli"
  | "japanese-wabi"
  | "architect-blueprint"
  | "neo-brutalist"
  | "fintech-slate"
  | "editorial-serif"
  | "bauhaus-geo"
  | "monochrome-ink"
  | "botanical-sage"
  | "retro-mac"
  | "royal-ivory"
  | "linear-dark";

export interface BusinessCardData {
  fullName: string;
  role: string;
  company: string;
  location: string;
  tagline: string;
  email: string;
  phone: string;
  website: string;
  github: string;
  linkedin: string;
  theme: CardThemeId;
  accentOverride?: string;
  avatarDataUrl?: string;
  qrMode: "card" | "vcard";
}

export const DEFAULT_CARD: BusinessCardData = {
  fullName: "Henry (Sheng-Wei) Tsai",
  role: "Software Engineer — Full-Stack & AI Systems",
  company: "Gradland",
  location: "Brisbane, Australia · Remote (AEST)",
  tagline: "TypeScript · Python · Go · Rust · AWS · LLM Evals",
  email: "henrytsaiqut@gmail.com",
  phone: "",
  website: "https://byhenrytsai.com",
  github: "github.com/Sheng-wei-Tsai",
  linkedin: "linkedin.com/in/henry-tsai-973438294",
  theme: "executive-obsidian",
  qrMode: "card",
};

export interface ThemeMeta {
  id: CardThemeId;
  name: string;
  category: "Formal" | "Tech" | "Editorial" | "Creative";
  blurb: string;
  swatch: [string, string, string];
  isDark: boolean;
  qrDark: string;
  qrLight: string;
}

export const CARD_THEMES: readonly ThemeMeta[] = [
  {
    id: "executive-obsidian",
    name: "Executive Obsidian",
    category: "Formal",
    blurb: "Matte obsidian slate with champagne-gold hairline trim",
    swatch: ["#0b0f17", "#d4af6a", "#f8fafc"],
    isDark: true,
    qrDark: "#f8fafc",
    qrLight: "#0b0f17",
  },
  {
    id: "royal-ivory",
    name: "Boardroom Ivory",
    category: "Formal",
    blurb: "Warm linen ivory with deep British racing green & serif monogram",
    swatch: ["#f8f5ee", "#14453d", "#1e293b"],
    isDark: false,
    qrDark: "#14453d",
    qrLight: "#f8f5ee",
  },
  {
    id: "fintech-slate",
    name: "FinTech Metal",
    category: "Formal",
    blurb: "Brushed titanium gradient with crisp banking-card geometry",
    swatch: ["#182230", "#38bdf8", "#e2e8f0"],
    isDark: true,
    qrDark: "#e2e8f0",
    qrLight: "#182230",
  },
  {
    id: "swiss-grid",
    name: "Swiss International",
    category: "Editorial",
    blurb: "Strict modernist grid with bold vermilion-red Swiss bar",
    swatch: ["#fafaf9", "#dc2626", "#111827"],
    isDark: false,
    qrDark: "#111827",
    qrLight: "#fafaf9",
  },
  {
    id: "cyberpunk-hud",
    name: "Cyberpunk 2077 HUD",
    category: "Tech",
    blurb: "Neon cyan & magenta corner brackets with terminal scanlines",
    swatch: ["#070914", "#00f0ff", "#ff2a85"],
    isDark: true,
    qrDark: "#00f0ff",
    qrLight: "#070914",
  },
  {
    id: "terminal-cli",
    name: "Developer Terminal",
    category: "Tech",
    blurb: "macOS shell window with structured JSON identity output",
    swatch: ["#0d1117", "#3fb950", "#58a6ff"],
    isDark: true,
    qrDark: "#3fb950",
    qrLight: "#0d1117",
  },
  {
    id: "linear-dark",
    name: "Linear Stealth",
    category: "Tech",
    blurb: "Carbon glass surface with razor-thin violet-indigo top rim",
    swatch: ["#0e0f14", "#818cf8", "#f1f5f9"],
    isDark: true,
    qrDark: "#f1f5f9",
    qrLight: "#0e0f14",
  },
  {
    id: "aurora-glass",
    name: "Aurora Glass",
    category: "Tech",
    blurb: "Frosted translucent glass floating over indigo-teal aurora",
    swatch: ["#0f172a", "#2dd4bf", "#a78bfa"],
    isDark: true,
    qrDark: "#ffffff",
    qrLight: "#0f172a",
  },
  {
    id: "architect-blueprint",
    name: "CAD Blueprint",
    category: "Tech",
    blurb: "Prussian engineering blue with white millimeter drafting grid",
    swatch: ["#0c3b75", "#ffffff", "#7dd3fc"],
    isDark: true,
    qrDark: "#ffffff",
    qrLight: "#0c3b75",
  },
  {
    id: "japanese-wabi",
    name: "Wabi-Sabi Minimal",
    category: "Editorial",
    blurb: "Warm washi paper, serene negative space & vermilion seal",
    swatch: ["#f5f0e6", "#b91c1c", "#292524"],
    isDark: false,
    qrDark: "#292524",
    qrLight: "#f5f0e6",
  },
  {
    id: "editorial-serif",
    name: "Editorial Magazine",
    category: "Editorial",
    blurb: "High-contrast magazine serif with hairline column rules",
    swatch: ["#ffffff", "#0f172a", "#64748b"],
    isDark: false,
    qrDark: "#0f172a",
    qrLight: "#ffffff",
  },
  {
    id: "monochrome-ink",
    name: "Monochrome Ink",
    category: "Formal",
    blurb: "Pitch-black & pure white ultra-high-contrast minimalism",
    swatch: ["#000000", "#ffffff", "#a1a1aa"],
    isDark: true,
    qrDark: "#ffffff",
    qrLight: "#000000",
  },
  {
    id: "botanical-sage",
    name: "Brisbane Botanical",
    category: "Editorial",
    blurb: "Calm eucalyptus sage & sandstone inspired by coastal QLD",
    swatch: ["#eef2ec", "#2f5d50", "#1f2937"],
    isDark: false,
    qrDark: "#2f5d50",
    qrLight: "#eef2ec",
  },
  {
    id: "neo-brutalist",
    name: "Neo-Brutalist",
    category: "Creative",
    blurb: "Heavy 3px ink borders, hard offset shadow & acid-yellow pop",
    swatch: ["#fef9c3", "#000000", "#facc15"],
    isDark: false,
    qrDark: "#000000",
    qrLight: "#fef9c3",
  },
  {
    id: "bauhaus-geo",
    name: "Bauhaus Geometric",
    category: "Creative",
    blurb: "Primary crimson, cobalt & ochre geometry on warm card stock",
    swatch: ["#f8f6f0", "#1d4ed8", "#dc2626"],
    isDark: false,
    qrDark: "#111827",
    qrLight: "#f8f6f0",
  },
  {
    id: "retro-mac",
    name: "Classic Mac 1984",
    category: "Creative",
    blurb: "Crisp System 7 title bar, pinstripe chrome & pixel framing",
    swatch: ["#e5e7eb", "#111827", "#ffffff"],
    isDark: false,
    qrDark: "#111827",
    qrLight: "#ffffff",
  },
] as const;

export function getThemeMeta(id: string): ThemeMeta {
  return (
    CARD_THEMES.find((t) => t.id === id) ?? CARD_THEMES[0]
  );
}

export function isValidThemeId(id: string): id is CardThemeId {
  return CARD_THEMES.some((t) => t.id === id);
}
