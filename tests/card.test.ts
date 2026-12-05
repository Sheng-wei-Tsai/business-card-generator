import { describe, expect, it } from "vitest";
import { CARD_THEMES, DEFAULT_CARD, getThemeMeta, isValidThemeId } from "@/lib/card-types";
import { buildVCard, buildVCardFilename } from "@/lib/vcard";
import { decodeCardFromParam, encodeCardToParam, getInitials } from "@/lib/share-codec";
import { buildApplePassJson, buildGoogleWalletGenericObject } from "@/lib/wallet-blueprints";

describe("Theme registry", () => {
  it("provides at least 15 unique designer themes", () => {
    expect(CARD_THEMES.length).toBeGreaterThanOrEqual(15);
    const ids = new Set(CARD_THEMES.map((t) => t.id));
    expect(ids.size).toBe(CARD_THEMES.length);
  });

  it("validates known theme IDs and falls back safely on unknown IDs", () => {
    expect(isValidThemeId("cyberpunk-hud")).toBe(true);
    expect(isValidThemeId("executive-obsidian")).toBe(true);
    expect(isValidThemeId("non-existent-theme")).toBe(false);
    expect(getThemeMeta("unknown").id).toBe("executive-obsidian");
  });
});

describe("RFC 6350 vCard (.vcf) builder", () => {
  it("generates a valid vCard 3.0 payload with escaped special characters", () => {
    const vcf = buildVCard({
      ...DEFAULT_CARD,
      fullName: "Henry Tsai",
      company: "Gradland, Pty; Ltd",
      phone: "+61 400 000 000",
      website: "gradland.au",
    });

    expect(vcf).toContain("BEGIN:VCARD\r\n");
    expect(vcf).toContain("VERSION:3.0\r\n");
    expect(vcf).toContain("N:Tsai;Henry;;;\r\n");
    expect(vcf).toContain("FN:Henry Tsai\r\n");
    expect(vcf).toContain("ORG:Gradland\\, Pty\\; Ltd\r\n");
    expect(vcf).toContain("TEL;TYPE=CELL,VOICE:+61 400 000 000\r\n");
    expect(vcf).toContain("URL;TYPE=WORK:https://gradland.au\r\n");
    expect(vcf).toContain("END:VCARD\r\n");
  });

  it("embeds base64 avatar photo when enabled and omits it when disabled", () => {
    const cardWithAvatar = {
      ...DEFAULT_CARD,
      avatarDataUrl: "data:image/jpeg;base64,/9j/4AAQSkZJRg==",
    };
    expect(buildVCard(cardWithAvatar, true)).toContain("PHOTO;ENCODING=b;TYPE=JPEG:/9j/4AAQSkZJRg==");
    expect(buildVCard(cardWithAvatar, false)).not.toContain("PHOTO;");
  });

  it("produces clean .vcf filenames", () => {
    expect(buildVCardFilename("Henry (Sheng-Wei) Tsai")).toBe("henry-sheng-wei-tsai.vcf");
    expect(buildVCardFilename("   ")).toBe("business-card.vcf");
  });
});

describe("Zero-DB URL share codec", () => {
  it("round-trips customized card data cleanly", () => {
    const custom = {
      ...DEFAULT_CARD,
      fullName: "Ada Lovelace",
      role: "Staff AI Engineer",
      theme: "cyberpunk-hud" as const,
      accentOverride: "#00f0ff",
      qrMode: "vcard" as const,
    };
    const encoded = encodeCardToParam(custom);
    const decoded = decodeCardFromParam(encoded);

    expect(decoded.fullName).toBe("Ada Lovelace");
    expect(decoded.role).toBe("Staff AI Engineer");
    expect(decoded.theme).toBe("cyberpunk-hud");
    expect(decoded.accentOverride).toBe("#00f0ff");
    expect(decoded.qrMode).toBe("vcard");
  });

  it("recovers safely from malformed, oversized, or invalid-color parameters", () => {
    expect(decodeCardFromParam("!!!not-valid-base64!!!")).toEqual(DEFAULT_CARD);
    expect(decodeCardFromParam("a".repeat(5000))).toEqual(DEFAULT_CARD);
    const badAccent = Buffer.from(
      JSON.stringify({ fullName: "Test", accentOverride: "javascript:alert(1)", theme: "invalid" })
    ).toString("base64url");
    const decoded = decodeCardFromParam(badAccent);
    expect(decoded.accentOverride).toBeUndefined();
    expect(decoded.theme).toBe(DEFAULT_CARD.theme);
  });

  it("extracts clean initials", () => {
    expect(getInitials("Henry (Sheng-Wei) Tsai")).toBe("HT");
    expect(getInitials("Cher")).toBe("CH");
  });
});

describe("Pluggable Apple & Google Wallet pass blueprints", () => {
  it("builds valid Apple pass.json fields", () => {
    const pass = buildApplePassJson(DEFAULT_CARD);
    expect(pass.formatVersion).toBe(1);
    expect(pass.generic.primaryFields[0].value).toBe(DEFAULT_CARD.fullName);
    expect(pass.generic.backFields.some((f) => f.key === "email")).toBe(true);
  });

  it("builds valid Google Wallet GenericObject fields", () => {
    const obj = buildGoogleWalletGenericObject(DEFAULT_CARD);
    expect(obj.header.defaultValue.value).toBe(DEFAULT_CARD.fullName);
    expect(obj.textModulesData.some((m) => m.id === "email")).toBe(true);
  });
});
