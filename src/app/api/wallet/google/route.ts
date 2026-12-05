import { NextRequest, NextResponse } from "next/server";
import { BusinessCardData } from "@/lib/card-types";
import { buildGoogleWalletGenericObject } from "@/lib/wallet-blueprints";

export async function POST(request: NextRequest) {
  let card: BusinessCardData;
  try {
    card = (await request.json()) as BusinessCardData;
  } catch {
    return NextResponse.json({ error: "Invalid JSON card payload." }, { status: 400 });
  }

  const genericObject = buildGoogleWalletGenericObject(card);
  const configured = Boolean(
    process.env.GOOGLE_WALLET_ISSUER_ID && process.env.GOOGLE_WALLET_SERVICE_ACCOUNT_JSON
  );

  if (!configured) {
    return NextResponse.json(
      {
        configured: false,
        message: "Google Wallet issuer credentials are not configured on this deployment yet.",
        setupSteps: [
          "Enable the Google Wallet API in Google Cloud and create a free Google Wallet Issuer account.",
          "Set GOOGLE_WALLET_ISSUER_ID and GOOGLE_WALLET_SERVICE_ACCOUNT_JSON in Vercel env vars.",
          "Until then, use Save .vcf or Android Quick Share for instant zero-cost native contact sharing.",
        ],
        genericObject,
      },
      { status: 501 }
    );
  }

  return NextResponse.json(
    {
      configured: true,
      message: "Credentials detected — sign the genericObject payload as an RS256 JWT to generate a pay.google.com/gp/v/save/<jwt> link.",
      genericObject,
    },
    { status: 501 }
  );
}
