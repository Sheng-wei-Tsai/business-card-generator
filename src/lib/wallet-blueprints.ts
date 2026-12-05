import { BusinessCardData, getThemeMeta } from "./card-types";

export function buildApplePassJson(card: BusinessCardData) {
  const theme = getThemeMeta(card.theme);
  return {
    formatVersion: 1,
    passTypeIdentifier: process.env.APPLE_PASS_TYPE_ID || "pass.com.example.businesscard",
    teamIdentifier: process.env.APPLE_TEAM_ID || "TEAMID0000",
    serialNumber: `card-${card.fullName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    organizationName: card.company || card.fullName,
    description: `${card.fullName} — Digital Business Card`,
    backgroundColor: theme.swatch[0],
    foregroundColor: theme.isDark ? "#FFFFFF" : "#111827",
    labelColor: card.accentOverride || theme.swatch[1],
    generic: {
      primaryFields: [{ key: "name", label: "NAME", value: card.fullName }],
      secondaryFields: [{ key: "role", label: "ROLE", value: card.role }],
      auxiliaryFields: [
        ...(card.company ? [{ key: "org", label: "COMPANY", value: card.company }] : []),
        ...(card.location ? [{ key: "loc", label: "LOCATION", value: card.location }] : []),
      ],
      backFields: [
        ...(card.email ? [{ key: "email", label: "Email", value: card.email }] : []),
        ...(card.phone ? [{ key: "phone", label: "Phone", value: card.phone }] : []),
        ...(card.website ? [{ key: "web", label: "Website", value: card.website }] : []),
        ...(card.github ? [{ key: "github", label: "GitHub", value: card.github }] : []),
        ...(card.linkedin ? [{ key: "linkedin", label: "LinkedIn", value: card.linkedin }] : []),
      ],
    },
  };
}

export function buildGoogleWalletGenericObject(card: BusinessCardData) {
  const theme = getThemeMeta(card.theme);
  const issuerId = process.env.GOOGLE_WALLET_ISSUER_ID || "ISSUER_ID";
  const slug = card.fullName.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "card";

  return {
    id: `${issuerId}.${slug}`,
    classId: `${issuerId}.business_card_v1`,
    genericType: "GENERIC_TYPE_UNSPECIFIED",
    hexBackgroundColor: theme.swatch[0],
    cardTitle: {
      defaultValue: { language: "en-AU", value: card.company || "Digital Business Card" },
    },
    header: {
      defaultValue: { language: "en-AU", value: card.fullName },
    },
    subheader: {
      defaultValue: { language: "en-AU", value: card.role },
    },
    textModulesData: [
      ...(card.email ? [{ id: "email", header: "Email", body: card.email }] : []),
      ...(card.phone ? [{ id: "phone", header: "Phone", body: card.phone }] : []),
      ...(card.website ? [{ id: "website", header: "Website", body: card.website }] : []),
      ...(card.location ? [{ id: "location", header: "Location", body: card.location }] : []),
    ],
  };
}
