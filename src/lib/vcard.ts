import { BusinessCardData } from "./card-types";

function escapeVCardText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function splitName(fullName: string): { first: string; last: string } {
  const cleaned = fullName.trim();
  if (!cleaned) return { first: "", last: "" };
  const parts = cleaned.split(/\s+/);
  if (parts.length === 1) return { first: parts[0], last: "" };
  const last = parts[parts.length - 1];
  const first = parts.slice(0, -1).join(" ");
  return { first, last };
}

/**
 * Generates an RFC 6350 / iOS & Android compatible vCard 3.0 string.
 * vCard 3.0 has the broadest native Contacts import compatibility across
 * iOS AirDrop, macOS Contacts, and Android Quick Share / Google Contacts.
 */
export function buildVCard(card: BusinessCardData, includeAvatar = true): string {
  const { first, last } = splitName(card.fullName);
  const lines: string[] = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${escapeVCardText(last)};${escapeVCardText(first)};;;`,
    `FN:${escapeVCardText(card.fullName.trim() || "Digital Card")}`,
  ];

  if (card.company.trim()) {
    lines.push(`ORG:${escapeVCardText(card.company.trim())}`);
  }
  if (card.role.trim()) {
    lines.push(`TITLE:${escapeVCardText(card.role.trim())}`);
  }
  if (card.phone.trim()) {
    lines.push(`TEL;TYPE=CELL,VOICE:${card.phone.trim()}`);
  }
  if (card.email.trim()) {
    lines.push(`EMAIL;TYPE=INTERNET,WORK:${card.email.trim()}`);
  }
  if (card.website.trim()) {
    lines.push(`URL;TYPE=WORK:${normalizeUrl(card.website)}`);
  }
  if (card.github.trim()) {
    lines.push(`item1.URL:${normalizeUrl(card.github)}`);
    lines.push("item1.X-ABLabel:GitHub");
  }
  if (card.linkedin.trim()) {
    lines.push(`item2.URL:${normalizeUrl(card.linkedin)}`);
    lines.push("item2.X-ABLabel:LinkedIn");
  }
  if (card.location.trim()) {
    lines.push(`ADR;TYPE=WORK:;;${escapeVCardText(card.location.trim())};;;;`);
  }
  if (card.tagline.trim()) {
    lines.push(`NOTE:${escapeVCardText(card.tagline.trim())}`);
  }

  if (includeAvatar && card.avatarDataUrl) {
    const match = /^data:image\/(jpeg|jpg|png);base64,(.+)$/i.exec(card.avatarDataUrl);
    if (match) {
      const format = match[1].toUpperCase() === "PNG" ? "PNG" : "JPEG";
      lines.push(`PHOTO;ENCODING=b;TYPE=${format}:${match[2]}`);
    }
  }

  lines.push("END:VCARD");
  return lines.join("\r\n") + "\r\n";
}

export function buildVCardFilename(fullName: string): string {
  const slug = fullName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${slug || "business-card"}.vcf`;
}
