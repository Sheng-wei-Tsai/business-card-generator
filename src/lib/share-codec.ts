import { BusinessCardData, DEFAULT_CARD, isValidThemeId } from "./card-types";

const SHAREABLE_KEYS = [
  "fullName",
  "role",
  "company",
  "location",
  "tagline",
  "email",
  "phone",
  "website",
  "github",
  "linkedin",
  "theme",
  "accentOverride",
  "qrMode",
] as const;

type ShareableCard = Pick<BusinessCardData, (typeof SHAREABLE_KEYS)[number]>;

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(encoded: string): string {
  const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "===".slice((base64.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Encodes card fields (excluding large inline avatar images) into a compact
 * URL-safe base64url string so any user can share their DIY card with zero DB.
 */
export function encodeCardToParam(card: BusinessCardData): string {
  const payload: Partial<ShareableCard> = {};
  for (const key of SHAREABLE_KEYS) {
    const val = card[key];
    if (typeof val === "string" && val.length > 0) {
      (payload as Record<string, string>)[key] = val;
    }
  }
  return toBase64Url(JSON.stringify(payload));
}

export function decodeCardFromParam(param: string | null | undefined): BusinessCardData {
  if (!param || param.length > 4096) {
    return { ...DEFAULT_CARD };
  }
  try {
    const parsed = JSON.parse(fromBase64Url(param)) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object") {
      return { ...DEFAULT_CARD };
    }
    const str = (k: keyof ShareableCard, fallback: string) =>
      typeof parsed[k] === "string" ? (parsed[k] as string).slice(0, 160) : fallback;

    const rawTheme = typeof parsed.theme === "string" ? parsed.theme : DEFAULT_CARD.theme;
    const rawQr = parsed.qrMode === "vcard" ? "vcard" : "card";
    const accent =
      typeof parsed.accentOverride === "string" && /^#[0-9a-fA-F]{6}$/.test(parsed.accentOverride)
        ? parsed.accentOverride
        : undefined;

    return {
      fullName: str("fullName", DEFAULT_CARD.fullName),
      role: str("role", DEFAULT_CARD.role),
      company: str("company", DEFAULT_CARD.company),
      location: str("location", DEFAULT_CARD.location),
      tagline: str("tagline", DEFAULT_CARD.tagline),
      email: str("email", DEFAULT_CARD.email),
      phone: str("phone", ""),
      website: str("website", DEFAULT_CARD.website),
      github: str("github", DEFAULT_CARD.github),
      linkedin: str("linkedin", DEFAULT_CARD.linkedin),
      theme: isValidThemeId(rawTheme) ? rawTheme : DEFAULT_CARD.theme,
      accentOverride: accent,
      qrMode: rawQr,
    };
  } catch {
    return { ...DEFAULT_CARD };
  }
}

export function getInitials(fullName: string): string {
  const words = fullName
    .replace(/\([^)]*\)/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "HT";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}
