"use client";

import { BusinessCardData } from "./card-types";
import { buildVCard, buildVCardFilename } from "./vcard";

export function downloadVCard(card: BusinessCardData): void {
  const vcf = buildVCard(card, true);
  const blob = new Blob([vcf], { type: "text/vcard;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = buildVCardFilename(card.fullName);
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Triggers native iOS Share Sheet (including AirDrop) or Android Quick Share.
 * Prefers sharing the actual .vcf contact file when the browser supports
 * navigator.canShare({ files }), gracefully falling back to sharing the URL.
 */
export async function shareCardNatively(
  card: BusinessCardData,
  shareUrl: string
): Promise<"file" | "url" | "copied"> {
  const filename = buildVCardFilename(card.fullName);
  const vcf = buildVCard(card, true);
  const file = new File([vcf], filename, { type: "text/vcard" });

  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    try {
      if (typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `${card.fullName} — Digital Business Card`,
          text: `${card.fullName} · ${card.role}`,
          files: [file],
        });
        return "file";
      }
      await navigator.share({
        title: `${card.fullName} — Digital Business Card`,
        text: `${card.fullName} · ${card.role}`,
        url: shareUrl,
      });
      return "url";
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        throw err;
      }
    }
  }

  if (typeof navigator !== "undefined" && navigator.clipboard) {
    await navigator.clipboard.writeText(shareUrl);
  }
  return "copied";
}
