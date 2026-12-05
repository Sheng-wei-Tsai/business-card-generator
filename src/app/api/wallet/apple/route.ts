import { NextRequest, NextResponse } from "next/server";
import { BusinessCardData } from "@/lib/card-types";
import { buildApplePassJson } from "@/lib/wallet-blueprints";

export async function POST(request: NextRequest) {
  let card: BusinessCardData;
  try {
    card = (await request.json()) as BusinessCardData;
  } catch {
    return NextResponse.json({ error: "Invalid JSON card payload." }, { status: 400 });
  }

  const passBlueprint = buildApplePassJson(card);
  const configured = Boolean(
    process.env.APPLE_PASS_TYPE_ID &&
      process.env.APPLE_TEAM_ID &&
      process.env.APPLE_PASS_CERT_PEM &&
      process.env.APPLE_PASS_KEY_PEM &&
      process.env.APPLE_WWDR_CERT_PEM
  );

  if (!configured) {
    return NextResponse.json(
      {
        configured: false,
        message: "Apple Wallet signing certificates are not configured on this deployment yet.",
        setupSteps: [
          "Create a Pass Type ID certificate in your paid Apple Developer Program account.",
          "Set APPLE_PASS_TYPE_ID, APPLE_TEAM_ID, APPLE_PASS_CERT_PEM, APPLE_PASS_KEY_PEM, and APPLE_WWDR_CERT_PEM in Vercel env vars.",
          "Until then, use Save .vcf or AirDrop / Share for instant zero-cost iOS native transfer.",
        ],
        passBlueprint,
      },
      { status: 501 }
    );
  }

  return NextResponse.json(
    {
      configured: true,
      message: "Credentials detected — attach a PKCS#7 signer (e.g. passkit-generator) to stream the signed .pkpass archive.",
      passBlueprint,
    },
    { status: 501 }
  );
}
